import { useWWSimStore } from '../../store/wealthWarmthStore';
import { useWWUiStore } from '../../store/wealthWarmthUiStore';
import { WW_ENDINGS, WW_ENDING_ORDER } from '../../simulation/wealthWarmthEndings';

export function SetupView() {
  const start = useWWSimStore((state) => state.start);
  const collection = useWWUiStore((state) => state.collection);
  const shareError = useWWUiStore((state) => state.shareError);

  return (
    <section className="ww-setup">
      <div className="ww-setup-inner">
        <div className="ww-eyebrow">随机际遇 · 条件分支 · 十一种人生结局</div>
        <h1>钱与家，<br /><em>如何两全。</em></h1>
        <p className="ww-setup-copy">
          从 18 岁走到 60 岁，升学、就业、城市、伴侣与生育都由你选择。
          不同路线会遇到不同际遇；学费、副业与照护都有明确期限，创业、进修和健康透支则可能留下数年后的「未来回响」。
          财富、关系与自我成长，都能写出自己的答案。
        </p>
        <button type="button" className="ww-primary" onClick={() => start()}>开启这一生</button>
        <div className="ww-hint">
          抉择数量随人生路线变化；每次开局生成新种子，结局后可重播同一种子。
          顶栏可调布局、速度与背景浓度。
        </div>
        {shareError && <div className="ww-error" role="alert">{shareError}</div>}
        <div className="ww-collection">
          <div className="ww-collection-head">
            <span>结局图鉴 {collection.length} / {WW_ENDING_ORDER.length}</span>
            <small>每种人生，都值得抵达一次</small>
          </div>
          <div className="ww-collection-grid" aria-label="结局图鉴">
            {WW_ENDING_ORDER.map((key) => {
              const unlocked = collection.includes(key);
              return (
                <div
                  key={key}
                  className={`ww-collection-item ${unlocked ? 'unlocked' : ''}`}
                  title={unlocked ? WW_ENDINGS[key].description : '尚未解锁'}
                >
                  {unlocked ? WW_ENDINGS[key].title : '未解锁'}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
