import { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { listSpecialties } from '../services/specialties';
import type { Specialty } from '../services/specialties';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';
import { listAppointments, createAppointment } from '../services/appointments';
import type { Appointment } from '../services/appointments';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const today = new Date().toISOString().split('T')[0];

export default function ClientBook() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [selSpec, setSelSpec] = useState<number | null>(null);
  const [selBarb, setSelBarb] = useState<number | null>(null);
  const [selDate, setSelDate] = useState<string | null>(null);
  const [selTime, setSelTime] = useState<string | null>(null);
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listSpecialties().then(setSpecialties).catch(() => {});
    listBarbers().then(setBarbers).catch(() => {});
    listAppointments().then(setAllAppointments).catch(() => {});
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

  function renderCalendar() {
    const m = calMonth, y = calYear;
    const fd = new Date(y, m, 1).getDay();
    const dim = new Date(y, m + 1, 0).getDate();
    const td = new Date(); td.setHours(0, 0, 0, 0);

    let html = DAYS.map(d => `<div class="cal-dn" style="text-align:center;font-size:.65rem;font-weight:700;color:var(--text-muted);padding:6px 0;text-transform:uppercase;letter-spacing:.5px">${d}</div>`).join('');
    for (let i = 0; i < fd; i++) html += '<div class="cal-d nil" style="cursor:default"></div>';

    for (let d = 1; d <= dim; d++) {
      const dt = new Date(y, m, d);
      const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isPast = dt < td;
      const isToday = ds === today;
      const isSel = ds === selDate;
      let cls = 'cal-d';
      if (isPast) cls += ' off';
      else if (isSel) cls += ' sel';
      else if (isToday) cls += ' now';

      html += `<div class="${cls}" style="text-align:center;padding:9px 2px;border-radius:5px;font-size:.85rem;cursor:pointer;transition:.15s;color:var(--text-secondary);
        ${isPast ? 'color:var(--smoke);opacity:.4;cursor:default' : ''}
        ${isSel ? 'background:var(--gold);color:var(--noir);font-weight:700' : ''}
        ${isToday && !isSel ? 'color:var(--gold);font-weight:700' : ''}
      " ${!isPast ? `onclick="window.pickDate && window.pickDate('${ds}')"` : ''}>${d}</div>`;
    }
    return html;
  }

  function renderTimes(): { dateLabel: string; available: string[]; taken: string[] } {
    if (!selDate) return { dateLabel: '', available: [], taken: [] };
    const dt = new Date(selDate + 'T00:00:00');
    const dayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const dateLabel = `${dayNames[dt.getDay()]}, ${dt.getDate()} de ${MONTHS[dt.getMonth()]}`;
    const isToday = selDate === today;
    const now = new Date();

    const taken = allAppointments
      .filter(a => a.date === selDate && a.barberId === selBarb && a.status === 'CONFIRMED')
      .map(a => a.time);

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
    listAppointments().then(setAllAppointments).catch(() => {});
  }

  useEffect(() => {
    function handlePickDate(ds: string) {
      setSelDate(ds);
      setSelTime(null);
    }
    (window as unknown as Record<string, unknown>).pickDate = handlePickDate;
    return () => { delete (window as unknown as Record<string, unknown>).pickDate; };
  }, []);

  const filteredBarbers = barbers.filter(b => b.specialties.some(s => s.id === selSpec));

  return (
    <div className="page active" style={{ animation: 'fadeUp .35s ease' }}>
      <div className="sec-head" style={{ marginBottom: 24 }}>
        <div className="sec-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Novo Agendamento
            </div>
            <div style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Escolha o serviço, barbeiro, data e horário desejados
            </div>
          </div>
        </div>
      </div>

      <div className="wiz-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 32 }}>
        {[1, 2, 3, 4].map((s, i) => (
          <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              width: 28, height: 28, borderRadius: '50%', border: `2px solid ${step > s ? 'var(--emerald)' : step === s ? 'var(--gold)' : 'var(--border-color)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.72rem', fontWeight: 700,
              color: step > s ? 'var(--emerald)' : step === s ? 'var(--noir)' : 'var(--text-muted)',
              background: step === s ? 'var(--gold)' : step > s ? 'rgba(45,155,110,.15)' : 'transparent'
            }}>{step > s ? <i className="fa-solid fa-check" style={{ fontSize: '.6rem' }}></i> : s}</span>
            <span className="wiz-txt" style={{ fontSize: '.78rem', color: step === s ? 'var(--gold)' : step > s ? 'var(--emerald)' : 'var(--text-muted)', fontWeight: 500 }}>
              {['Serviço', 'Barbeiro', 'Horário', 'Confirmar'][s - 1]}
            </span>
            {i < 3 && (
              <span style={{
                width: 40, height: 1.5, background: step > s + 1 ? 'var(--emerald)' : 'var(--border-color)',
                margin: '0 6px', transition: '.25s'
              }}></span>
            )}
          </span>
        ))}
      </div>

      {step === 1 && (
        <div className="wiz-panel active" style={{ maxWidth: 860, margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, textAlign: 'center', marginBottom: 4 }}>
            Qual serviço deseja?
          </div>
          <p style={{ textAlign: 'center', fontSize: '.85rem', color: 'var(--text-muted)', marginBottom: 24 }}>
            Selecione a especialidade para o atendimento
          </p>
          <div className="spec-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
            {specialties.map(s => (
              <div key={s.id} onClick={() => pickSpec(s.id)}
                style={{
                  textAlign: 'center', padding: '22px 12px', cursor: 'pointer',
                  background: selSpec === s.id ? 'rgba(201,168,76,.06)' : 'var(--bg-surface)',
                  border: `1.5px solid ${selSpec === s.id ? 'var(--gold)' : 'var(--border-color)'}`,
                  borderRadius: 8, transition: 'all .2s'
                }}>
                <div style={{
                  width: 44, height: 44, margin: '0 auto 10px', borderRadius: 10,
                  background: selSpec === s.id ? 'rgba(201,168,76,.18)' : 'rgba(201,168,76,.08)',
                  color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem'
                }}>
                  <i className="fa-solid fa-cut"></i>
                </div>
                <div style={{ fontSize: '.82rem', fontWeight: 600 }}>{s.name}</div>
              </div>
            ))}
          </div>
          <div className="wiz-foot" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 28 }}>
            <button className="btn btn-gold btn-sm" onClick={() => wizGo(2)} disabled={!selSpec}>
              Próximo <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="wiz-panel active" style={{ maxWidth: 860, margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, textAlign: 'center', marginBottom: 4 }}>
            Escolha seu barbeiro
          </div>
          <p style={{ textAlign: 'center', fontSize: '.85rem', color: 'var(--text-muted)', marginBottom: 24 }}>
            {selSpec ? `Disponíveis para ${specialties.find(s => s.id === selSpec)?.name}` : ''}
          </p>
          <div className="barb-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12 }}>
            {filteredBarbers.map(b => {
              const initials = b.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
              return (
                <div key={b.id} onClick={() => pickBarb(b.id)}
                  style={{
                    textAlign: 'center', padding: '22px 16px', cursor: 'pointer',
                    background: selBarb === b.id ? 'rgba(201,168,76,.06)' : 'var(--bg-surface)',
                    border: `1.5px solid ${selBarb === b.id ? 'var(--gold)' : 'var(--border-color)'}`,
                    borderRadius: 8, transition: 'all .2s'
                  }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%', margin: '0 auto 10px',
                    background: 'linear-gradient(135deg, var(--caramel), var(--honey))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.1rem', fontWeight: 700, color: 'var(--noir)'
                  }}>{initials}</div>
                  <div style={{ fontSize: '.92rem', fontWeight: 600, marginBottom: 2 }}>{b.name}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
                    {b.specialties.map(sp => (
                      <span key={sp.id} style={{
                        padding: '2px 7px', borderRadius: 3, fontSize: '.65rem', fontWeight: 500,
                        background: 'var(--divider-color)', color: 'var(--text-muted)'
                      }}>{sp.name}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="wiz-foot" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
            <button className="btn btn-outline btn-sm" onClick={() => wizGo(1)}><i className="fa-solid fa-arrow-left"></i> Voltar</button>
            <button className="btn btn-gold btn-sm" onClick={() => wizGo(3)} disabled={!selBarb}>
              Próximo <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="wiz-panel active" style={{ maxWidth: 860, margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, textAlign: 'center', marginBottom: 4 }}>
            Escolha data e horário
          </div>
          <p style={{ textAlign: 'center', fontSize: '.85rem', color: 'var(--text-muted)', marginBottom: 24 }}>
            Selecione o melhor dia e horário
          </p>
          <div className="cal-row" style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <div className="cal-box" style={{ flex: 1, minWidth: 280, background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 18 }}>
              <div className="cal-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ fontSize: '.95rem', fontWeight: 600 }}>{MONTHS[calMonth]} {calYear}</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => chgMonth(-1)} style={{
                    width: 28, height: 28, border: '1px solid var(--border-color)', borderRadius: 5,
                    background: 'none', color: 'var(--text-secondary)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem'
                  }}><i className="fa-solid fa-chevron-left"></i></button>
                  <button onClick={() => chgMonth(1)} style={{
                    width: 28, height: 28, border: '1px solid var(--border-color)', borderRadius: 5,
                    background: 'none', color: 'var(--text-secondary)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem'
                  }}><i className="fa-solid fa-chevron-right"></i></button>
                </div>
              </div>
              <div className="cal-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}
                dangerouslySetInnerHTML={{ __html: renderCalendar() }} />
            </div>
            <div className="time-panel" style={{ flex: 1, minWidth: 240 }}>
              {(() => {
                const { dateLabel, available, taken } = renderTimes();
                return (
                  <>
                    <div className="time-title" style={{ fontSize: '.88rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <i className="fa-regular fa-clock" style={{ color: 'var(--gold)' }}></i>
                      <span>{selDate ? dateLabel : 'Selecione uma data'}</span>
                    </div>
                    {selDate ? (
                      <div className="time-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 6 }}>
                        {available.length > 0 ? available.map(t => {
                          const isTaken = taken.includes(t);
                          const isSel = selTime === t;
                          return (
                            <div key={t} onClick={() => !isTaken && pickTime(t)}
                              style={{
                                padding: '10px 4px', textAlign: 'center', borderRadius: 5,
                                fontSize: '.85rem', fontWeight: isSel ? 700 : 500, cursor: isTaken ? 'not-allowed' : 'pointer',
                                color: isSel ? 'var(--noir)' : isTaken ? 'var(--text-muted)' : 'var(--text-secondary)',
                                background: isSel ? 'var(--gold)' : 'var(--bg-surface)',
                                border: `1px solid ${isSel ? 'var(--gold)' : isTaken ? 'var(--border-color)' : 'var(--border-color)'}`,
                                opacity: isTaken ? 0.25 : 1,
                                textDecoration: isTaken ? 'line-through' : 'none',
                                transition: '.15s'
                              }}>{t}</div>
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
          <div className="wiz-foot" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
            <button className="btn btn-outline btn-sm" onClick={() => wizGo(2)}><i className="fa-solid fa-arrow-left"></i> Voltar</button>
            <button className="btn btn-gold btn-sm" onClick={() => wizGo(4)} disabled={!selDate || !selTime}>
              Próximo <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="wiz-panel active" style={{ maxWidth: 860, margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, textAlign: 'center', marginBottom: 4 }}>
            Confirme seu agendamento
          </div>
          <p style={{ textAlign: 'center', fontSize: '.85rem', color: 'var(--text-muted)', marginBottom: 24 }}>
            Revise os detalhes antes de confirmar
          </p>
          {(() => {
            const { barb, spec } = renderSummary();
            const initials = barb ? barb.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '';
            const dt = selDate ? new Date(selDate + 'T00:00:00') : null;
            const dayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
            const fullDate = dt ? `${dayNames[dt.getDay()]}, ${dt.getDate()} de ${MONTHS[dt.getMonth()]}` : '';
            return (
              <div className="bk-sum" style={{
                maxWidth: 440, margin: '0 auto', background: 'var(--bg-surface)',
                border: '1px solid rgba(201,168,76,.2)', borderRadius: 10, padding: 28
              }}>
                <div style={{
                  width: 50, height: 50, borderRadius: '50%', margin: '0 auto 12px',
                  background: 'linear-gradient(135deg, var(--caramel), var(--honey))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1rem', fontWeight: 700, color: 'var(--noir)'
                }}>{initials}</div>
                <div style={{ textAlign: 'center', fontSize: '1rem', fontWeight: 600, marginBottom: 18 }}>{barb?.name}</div>
                <div className="bk-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--divider-color)' }}>
                  <span style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}><i className="fa-solid fa-star" style={{ color: 'var(--gold)', marginRight: 5 }}></i>Serviço</span>
                  <span style={{ fontSize: '.88rem', fontWeight: 600 }}>{spec?.name}</span>
                </div>
                <div className="bk-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--divider-color)' }}>
                  <span style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}><i className="fa-regular fa-calendar" style={{ color: 'var(--gold)', marginRight: 5 }}></i>Data</span>
                  <span style={{ fontSize: '.88rem', fontWeight: 600 }}>{fullDate}</span>
                </div>
                <div className="bk-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
                  <span style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}><i className="fa-regular fa-clock" style={{ color: 'var(--gold)', marginRight: 5 }}></i>Horário</span>
                  <span style={{ fontSize: '.88rem', fontWeight: 600 }}>{selTime}</span>
                </div>
              </div>
            );
          })()}
          <div className="wiz-foot" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
            <button className="btn btn-outline btn-sm" onClick={() => wizGo(3)}><i className="fa-solid fa-arrow-left"></i> Voltar</button>
            <button className="btn btn-gold btn-sm" onClick={confirmBook} disabled={loading}>
              {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-check"></i>}
              Confirmar
            </button>
          </div>
        </div>
      )}

      {step === 5 && done && (
        <div className="wiz-panel active" style={{ maxWidth: 860, margin: '0 auto' }}>
          <div className="bk-ok" style={{ textAlign: 'center', padding: '48px 20px' }}>
            <div style={{
              width: 68, height: 68, borderRadius: '50%', margin: '0 auto 18px',
              background: 'rgba(45,155,110,.12)', color: 'var(--emerald)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
              animation: 'pop .4s cubic-bezier(.36,.07,.19,.97)'
            }}><i className="fa-solid fa-check"></i></div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600, marginBottom: 6 }}>
              Agendamento Confirmado!
            </h2>
            <p style={{ fontSize: '.88rem', color: 'var(--text-muted)', marginBottom: 24 }}>
              Seu horário foi reservado. Prepare-se para ficar no estilo!
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-outline btn-sm" onClick={() => window.location.href = '/appointments'}>
                <i className="fa-solid fa-calendar-check"></i> Ver Horários
              </button>
              <button className="btn btn-gold btn-sm" onClick={resetAll}>
                <i className="fa-solid fa-plus"></i> Agendar Outro
              </button>
            </div>
          </div>
          <style>{`
            @keyframes pop { 0% { transform: scale(0); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
          `}</style>
        </div>
      )}

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .spec-grid > div:hover:not([style*="gold"]) { border-color: var(--smoke) !important; background: var(--bg-raised) !important; }
        .barb-grid > div:hover:not([style*="gold"]) { border-color: var(--smoke) !important; }
        .cal-d:hover:not(.off):not(.nil) { background: var(--bg-hover); color: var(--text-primary); }
        .time-g > div:hover { border-color: var(--gold) !important; color: var(--gold) !important; }
        @media(max-width:900px) {
          .cal-row { flex-direction: column !important; }
          .wiz-txt { display: none; }
        }
      `}</style>
    </div>
  );
}
