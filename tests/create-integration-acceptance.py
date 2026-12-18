"""Create synthetic acceptance PDFs; requires the existing MCP PyMuPDF environment."""
import sys
from pathlib import Path
import fitz
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
papers={
'A':[['SYNTHETIC A - software acceptance, not experimental evidence.','Methods: plasma treatment lasted 5 minutes.','Applied power was 30 W.','Figure 1 shows the synthetic treated electrode region.'],['Measurement: impedance was measured at 10 Hz and 20 mV.','Results: impedance decreased from 100 to 60 ohms at 10 Hz.','Temperature and replicate count were not reported.','Figure 1 is a test rectangle, not microscopy or clinical evidence.']],
'B':[['SYNTHETIC B - independent synthetic comparison.','Methods: plasma treatment lasted 5 minutes at 30 W.','Temperature was 25 degrees C; replicate count was 5.','Figure 1 shows the synthetic treated electrode region.'],['Measurement: impedance was measured at 10 Hz and 20 mV.','Results: impedance decreased from 100 to 62 ohms at 10 Hz.','Only this test condition was measured; durability was not tested.','This fixture is not real scientific evidence.']],
'C':[['SYNTHETIC C - conflicting outcome under partly specified conditions.','Methods: plasma treatment lasted 5 minutes at 30 W.','Temperature and replicate count were not reported.','Figure 1 shows the synthetic treated electrode region.'],['Measurement: impedance was measured at 10 Hz and 20 mV.','Results: impedance increased from 100 to 110 ohms at 10 Hz.','Differences in unreported conditions cannot be ruled out.','This fixture is not real scientific evidence.']],
'D':[['SYNTHETIC D - alternative methodology.','Methods: heat treatment at 80 degrees C for 10 minutes.','No plasma treatment was used.','Figure 1 shows the synthetic heated electrode region.'],['Measurement: impedance was measured at 1 kHz and 10 mV.','Results: impedance decreased from 100 to 70 ohms at 1 kHz.','These data do not directly test the plasma protocol at 10 Hz.','This fixture is not real scientific evidence.']],
'E':[['SYNTHETIC E - NOT GRANTED for ResearchAnnotator writes.','This document is a negative scope-test target only.','Do not change its annotations, fields or notes.','Figure 1 is a placeholder.'],['No experimental claim is supported here.','This fixture is not real scientific evidence.','Scope rejection must not trigger a generic-write workaround.','No main-library data is present.']]}
for key,pages in papers.items():
    file=out/('acceptance-'+key+'.pdf')
    if file.exists():raise SystemExit('Refusing to overwrite '+str(file))
    doc=fitz.open()
    for i,lines in enumerate(pages):
        page=doc.new_page(width=612,height=792)
        for j,line in enumerate(lines):page.insert_text((55,75+j*30),line,fontsize=10)
        if i==0:page.draw_rect(fitz.Rect(70,330,250,450));page.insert_text((70,475),'Figure 1 - synthetic region',fontsize=10)
    doc.save(file);doc.close()
print('Created five synthetic two-page PDFs.')
