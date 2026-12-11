import { useEffect, useRef } from 'react';
import type { Project } from '../data/types.ts';
import { Icon } from './Icon.tsx';
import { ProjectPreview, previewSource } from './ProjectPreview.tsx';

export function PreviewDialog({ project, toolIndex, hour, onHourChange, open, onClose }: {
  project: Project; toolIndex: number; hour: number; onHourChange: (hour: number) => void; open: boolean; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);
  return <dialog id="preview-dialog" aria-labelledby="preview-title" ref={dialog} onClose={onClose} onClick={(event) => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
  }}>
    <div className="dialog-header"><div><p id="dialog-kind" className="eyebrow">{project.preview.label}</p><h2 id="preview-title">{project.preview.caption}</h2></div><button className="icon-button close-dialog" type="button" aria-label="Close preview" title="Close preview" onClick={() => dialog.current?.close()}><Icon name="close" /></button></div>
    <ProjectPreview project={project} toolIndex={toolIndex} hour={hour} onHourChange={onHourChange} modal />
    <a id="preview-source" className="text-link" href={previewSource(project.preview.source)} target="_blank" rel="noreferrer">Open source <Icon name="arrow" /></a>
  </dialog>;
}
