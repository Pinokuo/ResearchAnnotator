/* Deterministic evidence references. Untrusted values are text, never HTML. */
var AnnotaEvidence = {
    escape(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },
    position(position, pageIndex) {
        if (!position || !Number.isInteger(pageIndex) || pageIndex < 0 || position.pageIndex !== pageIndex ||
            !Array.isArray(position.rects) || !position.rects.length || position.rects.length > 2000) return null;
        if (position.rects.some(r => !Array.isArray(r) || r.length !== 4 || r.some(n => !Number.isFinite(n)) || r[2] <= r[0] || r[3] <= r[1])) return null;
        return {pageIndex, rects: position.rects.map(r => r.slice())};
    },
    // Keep individual glyph rectangles: a union can include another column or paragraph.
    rectangles(chars) {
        if (!chars.length || chars.length > 2000) return null;
        const rects = chars.map(c => c.rect);
        return this.position({pageIndex:0,rects},0)?.rects || null;
    },
    async resolve(ref, library) {
        if (!ref || !/^[A-Za-z0-9_-]{1,80}$/.test(ref.id || '') || !/^[A-Z0-9]{8}$/.test(ref.attachmentKey || '')) throw Error('Invalid evidence identity');
        const lib = AnnotaData.resolveLibrary(library);
        if (!lib) throw Error('Evidence library unavailable');
        const attachment = await AnnotaData.annotation(lib.libraryID, ref.attachmentKey);
        if (!attachment?.isPDFAttachment?.() || attachment.deleted || attachment.libraryID !== lib.libraryID) throw Error('Evidence attachment unavailable');
        let passage;
        if (ref.annotationKey) {
            if (!/^[A-Z0-9]{8}$/.test(ref.annotationKey)) throw Error('Invalid evidence annotation');
            const annotation = await AnnotaData.annotation(lib.libraryID, ref.annotationKey);
            if (!annotation?.isAnnotation?.() || annotation.deleted || annotation.parentID !== attachment.id || annotation.libraryID !== lib.libraryID) throw Error('Evidence annotation/attachment mismatch');
            let position = annotation.annotationPosition;
            if (typeof position === 'string') position = JSON.parse(position);
            passage = {annotationKey:annotation.key,pageIndex:position?.pageIndex,pageLabel:annotation.annotationPageLabel || '',
                text:annotation.annotationText || '',position,type:annotation.annotationType};
        } else if (ref.passageID) {
            const key = AnnotaResearchChat.key({library,key:attachment.key});
            const document = AnnotaResearchChat.index.documents[key];
            passage = document?.passages.find(p => p.id === ref.passageID);
            if (!passage || passage.ref?.key !== attachment.key || AnnotaData.libraryKey(passage.ref.library) !== AnnotaData.libraryKey(library)) throw Error('Evidence passage unavailable');
            if ((await AnnotaResearchChat.citationStatus(passage)).status !== 'available') throw Error('Evidence source changed or unavailable');
        } else throw Error('A native annotation or indexed passage identity is required');
        if (!Number.isInteger(passage.pageIndex) || passage.pageIndex < 0 || ref.pageIndex !== undefined && ref.pageIndex !== passage.pageIndex) throw Error('Conflicting or unavailable evidence page');
        const info = await AnnotaResearchChat.fileInfo(attachment,true);
        if (ref.fingerprint && ref.fingerprint !== info.fingerprint) throw Error('Evidence document changed');
        const position = ref.annotationKey||passage.locationVersion===2?this.position(passage.position,passage.pageIndex):null;
        const parent = attachment.parentID ? await Zotero.Items.getAsync(attachment.parentID) : null;
        const path = library.type === 'group' ? 'groups/' + library.id : 'library';
        const url = 'zotero://open-pdf/' + path + '/items/' + attachment.key + '?page=' + (passage.pageIndex+1) +
            (passage.annotationKey ? '&annotation=' + passage.annotationKey : '');
        return {id:ref.id,library:AnnotaInfrastructure.clone(library),attachmentKey:attachment.key,parentKey:parent?.key || null,
            annotationKey:passage.annotationKey || null,passageID:ref.passageID || null,pageIndex:passage.pageIndex,
            pageLabel:passage.pageLabel || String(passage.pageIndex+1),text:passage.text || '',fingerprint:info.fingerprint,
            position,exact:!!position,title:parent?.getDisplayTitle?.() || attachment.key,url,
            notice:position ? '' : 'Verified page only; exact highlighting unavailable.'};
    },
    saved(item) {
        const key = item && AnnotaCardFields.keyOf(item.libraryID,item.key);
        return AnnotaCardFields._store?.[key]?.evidence || {};
    },
    async navigate(entry) {
        const current=await this.resolve({id:entry.id,attachmentKey:entry.attachmentKey,
            ...(entry.annotationKey?{annotationKey:entry.annotationKey}:{passageID:entry.passageID}),
            pageIndex:entry.pageIndex,fingerprint:entry.fingerprint},entry.library);
        if(JSON.stringify(current.position)!==JSON.stringify(entry.position))throw Error('Evidence location changed. Review the source before using this reference.');
        const library=AnnotaData.resolveLibrary(entry.library),attachment=await AnnotaData.annotation(library.libraryID,entry.attachmentKey);
        const location=current.annotationKey?{annotationID:current.annotationKey}:current.position?{position:current.position}:{pageIndex:current.pageIndex};
        const reader=await Zotero.Reader.open(attachment.id,location);
        return {reader,exact:current.exact,pageIndex:current.pageIndex};
    },
    preview(row,value,item){
        let preview=row.querySelector?.('.annota-evidence-preview');
        if(typeof value!=='string'||!value.includes('[[evidence:')){preview?.remove();return;}
        if(!preview){preview=row.ownerDocument.createElement('div');preview.className='annota-evidence-preview';preview.setAttribute('aria-label','Saved supporting evidence');row.append(preview);}
        this.render(preview,value,item);
    },
    html(value, item) {
        const evidence = this.saved(item);
        let output = '', offset = 0;
        for (const match of String(value).matchAll(/\[\[evidence:([A-Za-z0-9_-]{1,80})\|([^\]\n]{1,180})\]\]/g)) {
            output += this.escape(String(value).slice(offset,match.index));
            const entry = evidence[match[1]];
            // Reconstruct from validated identifiers, never trust a stored arbitrary URL.
            if (entry && AnnotaData.resolveLibrary(entry.library)?.libraryID === item.libraryID && /^[A-Z0-9]{8}$/.test(entry.attachmentKey) && Number.isInteger(entry.pageIndex) && entry.pageIndex >= 0 &&
                ['user','local','group'].includes(entry.library?.type) && typeof entry.library.id === 'string' && (entry.library.type !== 'group' || /^\d+$/.test(entry.library.id)) &&
                (!entry.annotationKey || /^[A-Z0-9]{8}$/.test(entry.annotationKey))) {
                const path = entry.library.type === 'group' ? 'groups/'+entry.library.id : 'library';
                const href = 'zotero://open-pdf/'+path+'/items/'+entry.attachmentKey+'?page='+(entry.pageIndex+1)+(entry.annotationKey?'&annotation='+entry.annotationKey:'');
                output += '<a href="'+this.escape(href)+'">'+this.escape(match[2])+'</a>';
                if (!entry.annotationKey) output += ' <small>(page navigation)</small>';
            } else output += this.escape(match[2])+' (unresolved evidence)';
            offset = match.index + match[0].length;
        }
        return output + this.escape(String(value).slice(offset));
    },
    render(element, value, item) {
        const doc=element.ownerDocument,html=this.html(value,item);
        element.replaceChildren();
        // Only our own tiny escaped grammar is interpreted; no untrusted HTML parser.
        for (const part of html.split(/(<a href="[^"]+">[^<]*<\/a>|<small>[^<]*<\/small>)/g)) {
            const link=part.match(/^<a href="([^"]+)">([^<]*)<\/a>$/);
            const plain=s=>AnnotaCardFields.plain(s);
            if(link){const a=doc.createElement('a');a.textContent=plain(link[2]);a.href=plain(link[1]);
                const entry=Object.values(this.saved(item)).find(e=>{
                    const path=e.library?.type==='group'?'groups/'+e.library.id:'library';
                    return a.href==='zotero://open-pdf/'+path+'/items/'+e.attachmentKey+'?page='+(e.pageIndex+1)+(e.annotationKey?'&annotation='+e.annotationKey:'');
                });
                if(entry)a.addEventListener('click',event=>{event.preventDefault();this.navigate(entry).catch(()=>{
                    const status=doc.createElement('span');status.setAttribute('role','status');status.textContent=' Evidence unavailable or changed; review the source.';a.after(status);
                });});
                element.append(a);}
            else element.append(doc.createTextNode(plain(part.replace(/^<small>|<\/small>$/g,''))));
        }
    }
};
