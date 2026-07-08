import { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { listSpecialties } from '../services/specialties';
import type { Specialty } from '../services/specialties';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';
import { createAppointment, getBarberSlots } from '../services/appointments';
import styles from './ClientBook.module.css';
import sharedStyles from '../styles/shared.module.css';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const today = new Date().toISOString().split('T')[0];

export default function ClientBook() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [selSpec, setSelSpec] = useState<number | null>(null);
  const [selBarb, setSelBarb] = useState<number | null>(null);
  const [selDate, setSelDate] = useState<string | null>(null);
  const [selTime, setSelTime] = useState<string | null>(null);
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [barberTakenSlots, setBarberTakenSlots] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      listSpecialties().then(setSpecialties).catch(() => {}),
      listBarbers().then(setBarbers).catch(() => {})
    ]).finally(() => setInitLoading(false));
  }, []);

  function wizGo(s: number) { setStep(s); }

  function pickSpec(id: number) {
    setSelSpec(id);
    setSelBarb(null);
    setSelDate(null);
    setSelTime(null);
  }

  function pickBarb(id: number) {
    setSelBarb(id);
    setSelDate(null);
    setSelTime(null);
  }

  function chgMonth(delta: number) {
    let m = calMonth + delta;
    let y = calYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setCalMonth(m);
    setCalYear(y);
  }

  function pickTime(t: string) {
    setSelTime(t);
  }


  function renderTimes(): { dateLabel: string; available: string[]; taken: string[] } {
    if (!selDate) return { dateLabel: '', available: [], taken: [] };
    const dt = new Date(selDate + 'T00:00:00');
    const dayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const dateLabel = `${dayNames[dt.getDay()]}, ${dt.getDate()} de ${MONTHS[dt.getMonth()]}`;
    const isToday = selDate === today;
    const now = new Date();

    const taken = barberTakenSlots;

    const slots: string[] = [];
    for (let h = 8; h <= 17; h++) {
      slots.push(`${String(h).padStart(2, '0')}:00`);
      slots.push(`${String(h).padStart(2, '0')}:30`);
    }

    const available = slots.filter(s => {
      if (!isToday) return true;
      const [sh, sm] = s.split(':').map(Number);
      return sh > now.getHours() || (sh === now.getHours() && sm > now.getMinutes());
    });

    return { dateLabel, available, taken };
  }

  function renderSummary() {
    const barb = barbers.find(b => b.id === selBarb);
    const spec = specialties.find(s => s.id === selSpec);
    return { barb, spec };
  }

  async function confirmBook() {
    if (!selBarb || !selSpec || !selDate || !selTime) return;
    setLoading(true);
    try {
      await createAppointment({ barberId: selBarb, specialtyId: selSpec, date: selDate, time: selTime });
      toast('Agendamento realizado!');
      setDone(true);
      setStep(5);
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao agendar.', 'err');
    } finally {
      setLoading(false);
    }
  }

  function resetAll() {
    setStep(1);
    setSelSpec(null);
    setSelBarb(null);
    setSelDate(null);
    setSelTime(null);
    setDone(false);
    setCalMonth(new Date().getMonth());
    setCalYear(new Date().getFullYear());
    setBarberTakenSlots([]);
  }

  useEffect(() => {
    function handlePickDate(ds: string) {
      setSelDate(ds);
      setSelTime(null);
      if (selBarb) {
        getBarberSlots(selBarb, ds).then(setBarberTakenSlots).catch(() => setBarberTakenSlots([]));
      }
    }
    (window as unknown as Record<string, unknown>).pickDate = handlePickDate;
    return () => { delete (window as unknown as Record<string, unknown>).pickDate; };
  }, [selBarb]);

  const filteredBarbers = barbers.filter(b => b.specialties.some(s => s.id === selSpec));

  // Build calendar data instead of innerHTML
  const calData = (() => {
    const m = calMonth, y = calYear;
    const fd = new Date(y, m, 1).getDay();
    const dim = new Date(y, m + 1, 0).getDate();
    const td = new Date(); td.setHours(0, 0, 0, 0);

    const cells: { id: string, content: string | number, isPast?: boolean, isToday?: boolean, isSel?: boolean, ds?: string, type: 'header'|'empty'|'day' }[] = [];
    
    DAYS.forEach(d => cells.push({ id: `h-${d}`, content: d, type: 'header' }));
    for (let i = 0; i < fd; i++) cells.push({ id: `e-${i}`, content: '', type: 'empty' });
    
    for (let d = 1; d <= dim; d++) {
      const dt = new Date(y, m, d);
      const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        id: `d-${d}`,
        content: d,
        type: 'day',
        isPast: dt < td,
        isToday: ds === today,
        isSel: ds === selDate,
        ds
      });
    }
    return cells;
  })();

  return (
    <div className={styles.page}>

      <div className={styles.wizBar}>
        {[1, 2, 3, 4].map((s, i) => (
          <span key={s} className={styles.wizStep}>
            <span className={`${styles.wizCircle} ${step > s ? styles.wizCircleDone : step === s ? styles.wizCircleActive : styles.wizCircleWait}`}>
              {step > s ? <i className="fa-solid fa-check" style={{ fontSize: '.6rem' }}></i> : s}
            </span>
            <span className={`${styles.wizTxt} ${step > s ? styles.wizTxtDone : step === s ? styles.wizTxtActive : styles.wizTxtWait}`}>
              {['Serviço', 'Barbeiro', 'Horário', 'Confirmar'][s - 1]}
            </span>
            {i < 3 && (
              <span className={`${styles.wizLine} ${step > s + 1 ? styles.wizLineDone : styles.wizLineWait}`}></span>
            )}
          </span>
        ))}
      </div>

      {step === 1 && (
        <div className={styles.wizPanel}>
          <div className={styles.panelTitle}>Qual serviço deseja?</div>
          <p className={styles.panelSub}>Selecione a especialidade para o atendimento</p>
          
          {initLoading ? (
            <div className={styles.specGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                 <div key={i} className={styles.specCard}>
                   <div className={styles.skeleton} style={{ width: 44, height: 44, margin: '0 auto 10px', borderRadius: 10 }} />
                   <div className={styles.skeleton} style={{ width: 80, height: 14, margin: '0 auto' }} />
                 </div>
              ))}
            </div>
          ) : (
            <div className={styles.specGrid}>
              {specialties.map(s => {
                const isSel = selSpec === s.id;
                return (
                  <div key={s.id} onClick={() => pickSpec(s.id)} className={`${styles.specCard} ${isSel ? styles.specCardOn : ''}`}>
                    <div className={`${styles.specIcon} ${isSel ? styles.specIconOn : styles.specIconOff}`}>
                      <i className="fa-solid fa-cut"></i>
                    </div>
                    <div className={styles.specName}>{s.name}</div>
                  </div>
                );
              })}
            </div>
          )}

          <div className={styles.wizFoot} style={{ justifyContent: 'flex-end' }}>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={() => wizGo(2)} disabled={!selSpec}>
              Próximo <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className={styles.wizPanel}>
          <div className={styles.panelTitle}>Escolha seu barbeiro</div>
          <p className={styles.panelSub}>
            {selSpec ? `Disponíveis para ${specialties.find(s => s.id === selSpec)?.name}` : ''}
          </p>
          <div className={styles.barbGrid}>
            {filteredBarbers.map(b => {
              const initials = b.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
              const isSel = selBarb === b.id;
              return (
                <div key={b.id} onClick={() => pickBarb(b.id)} className={`${styles.barbCard} ${isSel ? styles.barbCardOn : ''}`}>
                  <div className={styles.barbAv}>{initials}</div>
                  <div className={styles.barbName}>{b.name}</div>
                  <div className={styles.barbSpecs}>
                    {b.specialties.map(sp => (
                      <span key={sp.id} className={styles.barbSpecTag}>{sp.name}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className={styles.wizFoot}>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${sharedStyles.btnSm}`} onClick={() => wizGo(1)}>
              <i className="fa-solid fa-arrow-left"></i> Voltar
            </button>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={() => wizGo(3)} disabled={!selBarb}>
              Próximo <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className={styles.wizPanel}>
          <div className={styles.panelTitle}>Escolha data e horário</div>
          <p className={styles.panelSub}>Selecione o melhor dia e horário</p>
          <div className={styles.calRow}>
            <div className={styles.calBox}>
              <div className={styles.calHead}>
                <div className={styles.calTitle}>{MONTHS[calMonth]} {calYear}</div>
                <div className={styles.calBtns}>
                  <button className={styles.calBtn} onClick={() => chgMonth(-1)}><i className="fa-solid fa-chevron-left"></i></button>
                  <button className={styles.calBtn} onClick={() => chgMonth(1)}><i className="fa-solid fa-chevron-right"></i></button>
                </div>
              </div>
              <div className={styles.calGrid}>
                {calData.map(c => {
                  if (c.type === 'header') {
                    return <div key={c.id} style={{ textAlign: 'center', fontSize: '.65rem', fontWeight: 700, color: 'var(--text-muted)', padding: '6px 0', textTransform: 'uppercase', letterSpacing: '.5px' }}>{c.content}</div>;
                  }
                  if (c.type === 'empty') {
                    return <div key={c.id} style={{ cursor: 'default' }}></div>;
                  }
                  
                  let cellStyle: React.CSSProperties = { textAlign: 'center', padding: '9px 2px', borderRadius: 5, fontSize: '.85rem', cursor: 'pointer', transition: '.15s', color: 'var(--text-secondary)' };
                  if (c.isPast) {
                    cellStyle = { ...cellStyle, color: 'var(--smoke)', opacity: 0.4, cursor: 'not-allowed' };
                  } else if (c.isSel) {
                    cellStyle = { ...cellStyle, background: 'var(--gold)', color: 'var(--noir)', fontWeight: 700 };
                  } else if (c.isToday) {
                    cellStyle = { ...cellStyle, color: 'var(--gold)', fontWeight: 700 };
                  }

                  return (
                    <div 
                      key={c.id} 
                      style={cellStyle}
                      onClick={() => !c.isPast && c.ds && (window as any).pickDate(c.ds)}
                      onMouseEnter={(e) => { if (!c.isPast && !c.isSel) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                      onMouseLeave={(e) => { if (!c.isPast && !c.isSel) e.currentTarget.style.background = 'transparent'; }}
                    >
                      {c.content}
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className={styles.timePanel}>
              {(() => {
                const { dateLabel, available, taken } = renderTimes();
                return (
                  <>
                    <div className={styles.timeTitle}>
                      <i className="fa-regular fa-clock"></i>
                      <span>{selDate ? dateLabel : 'Selecione uma data'}</span>
                    </div>
                    {selDate ? (
                      <div className={styles.timeGrid}>
                        {available.length > 0 ? available.map(t => {
                          const isTaken = taken.includes(t);
                          const isSel = selTime === t;
                          const tClass = isSel ? styles.timeSlotOn : isTaken ? styles.timeSlotOff : styles.timeSlotFree;
                          return (
                            <div key={t} onClick={() => !isTaken && pickTime(t)} className={`${styles.timeSlot} ${tClass}`}>
                              {t}
                            </div>
                          );
                        }) : (
                          <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', gridColumn: '1 / -1', textAlign: 'center', padding: 20 }}>
                            Nenhum horário disponível.
                          </p>
                        )}
                      </div>
                    ) : null}
                  </>
                );
              })()}
            </div>
          </div>
          <div className={styles.wizFoot}>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${sharedStyles.btnSm}`} onClick={() => wizGo(2)}>
              <i className="fa-solid fa-arrow-left"></i> Voltar
            </button>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={() => wizGo(4)} disabled={!selDate || !selTime}>
              Próximo <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className={styles.wizPanel}>
          <div className={styles.panelTitle}>Confirme seu agendamento</div>
          <p className={styles.panelSub}>Revise os detalhes antes de confirmar</p>
          {(() => {
            const { barb, spec } = renderSummary();
            const initials = barb ? barb.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '';
            const dt = selDate ? new Date(selDate + 'T00:00:00') : null;
            const dayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
            const fullDate = dt ? `${dayNames[dt.getDay()]}, ${dt.getDate()} de ${MONTHS[dt.getMonth()]}` : '';
            return (
              <div className={styles.bkSum}>
                <div className={styles.bkAv}>{initials}</div>
                <div className={styles.bkName}>{barb?.name}</div>
                <div className={styles.bkRow}>
                  <span className={styles.bkLabel}><i className="fa-solid fa-star"></i>Serviço</span>
                  <span className={styles.bkVal}>{spec?.name}</span>
                </div>
                <div className={styles.bkRow}>
                  <span className={styles.bkLabel}><i className="fa-regular fa-calendar"></i>Data</span>
                  <span className={styles.bkVal}>{fullDate}</span>
                </div>
                <div className={styles.bkRow}>
                  <span className={styles.bkLabel}><i className="fa-regular fa-clock"></i>Horário</span>
                  <span className={styles.bkVal}>{selTime}</span>
                </div>
              </div>
            );
          })()}
          <div className={styles.wizFoot}>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${sharedStyles.btnSm}`} onClick={() => wizGo(3)}>
              <i className="fa-solid fa-arrow-left"></i> Voltar
            </button>
            <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={confirmBook} disabled={loading}>
              {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-check"></i>} Confirmar
            </button>
          </div>
        </div>
      )}

      {step === 5 && done && (
        <div className={styles.wizPanel}>
          <div className={styles.bkOk}>
            <div className={styles.bkOkIcon}><i className="fa-solid fa-check"></i></div>
            <h2 className={styles.panelTitle} style={{ marginBottom: 6 }}>Agendamento Confirmado!</h2>
            <p className={styles.panelSub} style={{ marginBottom: 24 }}>Seu horário foi reservado. Prepare-se para ficar no estilo!</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${sharedStyles.btnSm}`} onClick={() => window.location.href = '/appointments'}>
                <i className="fa-solid fa-calendar-check"></i> Ver Horários
              </button>
              <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={resetAll}>
                <i className="fa-solid fa-plus"></i> Agendar Outro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
