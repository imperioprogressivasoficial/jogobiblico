import { Icon } from '../art/icons';
import { audio } from '../../game/AudioManager';
import { MAX_CHARGES, POWERS, powerDuration } from '../../data/powers';
import { UPGRADES } from '../../data/progression';
import { TALENT_VALUE, progression } from '../../state/ProgressionManager';
import { Btn, CoinIcon, RelicIcon, TopBar } from '../components/common';
import { UIManager, fmt, useProgress } from '../UIManager';

/** Loja do Davi: poderes, itens da corrida e a troca de talentos por denários. */
export function ShopScreen() {
  useProgress();
  const talents = progression.data.relics;
  return (
    <div className="screen list-screen" data-testid="shop-screen">
      <TopBar title="Loja" />
      <div className="scroll-area">
        <h3 className="section-title shop-sub">Poderes do Davi</h3>
        <PowersList />
        <h3 className="section-title shop-sub">Itens da corrida</h3>
        <UpgradesList />
        <h3 className="section-title shop-sub">Trocar talentos</h3>
        <div className="shop-list">
          <div className="shop-item">
            <div className="shop-avatar emoji">
              <RelicIcon size={34} />
            </div>
            <div className="shop-info">
              <strong>1 talento vale {fmt(TALENT_VALUE)} denários</strong>
              <small>Você tem {fmt(talents)}. Ache talentos nas corridas e nas missões do dia.</small>
            </div>
            <Btn variant="gold" size="sm" sfx={null} disabled={talents < 1} testId="trade-talent" onClick={() => audio.play(progression.tradeTalent() ? 'buy' : 'error')}>
              Trocar
            </Btn>
          </div>
        </div>
        <button type="button" className="feat-banner feat-banner-learn" onClick={() => UIManager.go('coins-info')} data-testid="feat-coins-info">
          <span className="feat-banner-art"><Icon name="verse" size={40} tone="#fff6c2" stroke="#5a3418" /></span>
          <span>
            <strong>Moedas da Bíblia</strong>
            <small>Denário, dracma, siclo, talento... aprenda a história de cada uma!</small>
          </span>
          <span className="feat-banner-go"><Icon name="play" size={18} tone="currentColor" /></span>
        </button>
      </div>
    </div>
  );
}

/** Itens que aparecem na pista (ímã, harpa, escudo): melhorar faz durarem mais. */
function UpgradesList() {
  const d = progression.data;
  return (
    <div className="shop-list">
      {UPGRADES.map((u) => {
        const lvl = d.upgrades[u.id] ?? 0;
        const cost = progression.upgradeCost(u.id);
        const dur = u.baseDuration + u.perLevel * lvl;
        return (
          <div key={u.id} className="shop-item">
            <div className="shop-avatar emoji">{u.icon}</div>
            <div className="shop-info">
              <strong>{u.name}</strong>
              <small>
                {u.description} Duração: {dur.toLocaleString('pt-BR')} s
              </small>
              <div className="pips">
                {u.costs.map((_, i) => (
                  <span key={i} className={`pip ${i < lvl ? 'on' : ''}`} />
                ))}
              </div>
            </div>
            {cost === null ? (
              <span className="owned">Máximo</span>
            ) : (
              <Btn
                variant="gold"
                size="sm"
                sfx={null}
                disabled={d.coins < cost}
                testId={`upgrade-${u.id}`}
                onClick={() => audio.play(progression.buyUpgrade(u.id) ? 'buy' : 'error')}
              >
                <CoinIcon size={16} /> {fmt(cost)}
              </Btn>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Os poderes — equipar, desbloquear, comprar cargas e melhorar a duração. */
function PowersList() {
  const d = progression.data;
  return (
    <div className="shop-list">
      <p className="muted center">
        Equipe <b>um poder</b> e use na corrida com <b>dois toques</b> na tela (ou a tecla E). Ganhe +1 carga do poder equipado a cada
        missão diária resgatada.
      </p>
      {POWERS.map((pw) => {
        const st = progression.powerState(pw.id);
        const status = progression.powerUnlockStatus(pw.id);
        const equipped = d.equippedPower === pw.id;
        const cost = progression.powerUpgradeCost(pw.id);
        const timed = pw.kind === 'timed';
        return (
          <div key={pw.id} className={`power-card ${equipped ? 'equipped' : ''} ${status.unlocked ? '' : 'locked'}`} style={{ borderColor: pw.color }} data-testid={`power-${pw.id}`}>
            <div className="power-card-head">
              <div className="power-card-icon" style={{ background: pw.color }}>
                {pw.icon}
              </div>
              <div className="power-card-title">
                <strong>{pw.name}</strong>
                <small>{pw.reference}</small>
              </div>
              {status.unlocked ? (
                equipped ? (
                  <span className="owned" data-testid={`equipped-${pw.id}`}>
                    ✔ Equipado
                  </span>
                ) : (
                  <Btn variant="green" size="sm" testId={`equip-${pw.id}`} onClick={() => progression.equipPower(pw.id)}>
                    Equipar
                  </Btn>
                )
              ) : (
                <span className="power-lock">🔒</span>
              )}
            </div>
            <p className="power-card-desc">{pw.description}</p>
            <small className="power-card-quote">“{pw.quote}” — {pw.reference}</small>
            {status.unlocked ? (
              <div className="power-card-actions">
                <div className="power-stat">
                  <span>
                    {pw.icon} <b data-testid={`charges-${pw.id}`}>{st.charges}</b> {st.charges === 1 ? pw.chargeName[0] : pw.chargeName[1]}
                  </span>
                  <Btn
                    variant="gold"
                    size="sm"
                    sfx={null}
                    disabled={d.coins < pw.chargeCost || st.charges >= MAX_CHARGES}
                    testId={`buy-charge-${pw.id}`}
                    onClick={() => audio.play(progression.buyPowerCharge(pw.id) ? 'buy' : 'error')}
                  >
                    +1 · <CoinIcon size={16} /> {fmt(pw.chargeCost)}
                  </Btn>
                </div>
                {timed && (
                  <div className="power-stat">
                    <span>
                      ⏱️ {powerDuration(pw, st.level).toLocaleString('pt-BR')} s
                      {cost !== null && <> → {powerDuration(pw, st.level + 1).toLocaleString('pt-BR')} s</>}
                      <span className="pips">
                        {pw.upgradeCosts.map((_, i) => (
                          <span key={i} className={`pip ${i < st.level ? 'on' : ''}`} />
                        ))}
                      </span>
                    </span>
                    {cost === null ? (
                      <span className="owned">Máximo</span>
                    ) : (
                      <Btn
                        variant="gold"
                        size="sm"
                        sfx={null}
                        disabled={d.coins < cost}
                        testId={`upgrade-${pw.id}`}
                        onClick={() => audio.play(progression.buyPowerUpgrade(pw.id) ? 'buy' : 'error')}
                      >
                        <CoinIcon size={16} /> {fmt(cost)}
                      </Btn>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="power-card-actions">
                <small className="muted">{status.label}</small>
                <Btn
                  variant="gold"
                  size="sm"
                  sfx={null}
                  disabled={!status.byStory && !status.canBuy}
                  testId={`unlock-${pw.id}`}
                  onClick={() => {
                    const ok = progression.unlockPower(pw.id, !status.byStory);
                    audio.play(ok ? 'buy' : 'error');
                  }}
                >
                  {status.byStory ? (
                    'Desbloquear'
                  ) : (
                    <>
                      Desbloquear · <CoinIcon size={16} /> {pw.unlock.type === 'story' ? fmt(pw.unlock.coins) : 0}
                    </>
                  )}
                </Btn>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
