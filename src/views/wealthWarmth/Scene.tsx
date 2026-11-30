import { wwScene } from './scenes';

export function WWSceneArt({ scene, className = '' }: { scene?: string; className?: string }) {
  const art = wwScene(scene);
  return (
    <div
      className={`ww-stage-art ${className}`}
      role="img"
      aria-label={art.title}
      dangerouslySetInnerHTML={{ __html: art.svg }}
    />
  );
}

export function WWSceneCaption({ scene, text }: { scene?: string; text?: string }) {
  const art = wwScene(scene);
  return (
    <div className="ww-stage-caption">
      <b>{art.title}</b>
      <p>{text ?? art.caption}</p>
    </div>
  );
}
