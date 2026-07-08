import { useState, useEffect } from 'react';
import { listAppointments } from '../services/appointments';
import type { Appointment } from '../services/appointments';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MONTHS_FULL = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

function formatDate(dateStr: string) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

function formatDateFull(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return `${DAYS[dt.getDay()]}, ${d} de ${MONTHS_FULL[m - 1]} de ${y}`;
}

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<'today' | 'future' | 'all'>('today');
  const [detailId, setDetailId] = useState<number | null>(null);

  useEffect(() => {
    listAppointments().then(setAppointments).catch(() => {});
  }, []);

  const today = new Date().toISOString().split('T')[0];

  let filtered = [...appointments];
  if (filter === 'today') filtered = filtered.filter(a => a.date === today);
  else if (filter === 'future') filtered = filtered.filter(a => a.date > today);
  filtered.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const detail = detailId ? appointments.find(a => a.id === detailId) : null;

  const tabs = [
    { key: 'today' as const, label: 'Hoje' },
    { key: 'future' as const, label: 'Futuros' },
    { key: 'all' as const, label: 'Todos' },
  ];

  return (
    <div className="page active" style={{ animation: 'fadeUp .35s ease' }}>
      <div className="sec-head" style={{ marginBottom: 24 }}>
        <div className="sec-row">
          <div>
            <div className="sec-title">Agendamentos</div>
            <div className="sec-sub">Todos os agendamentos da barbearia</div>
          </div>
          <div className="tabs">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setFilter(t.key)}
                className={`tab-btn${filter === t.key ? ' on' : ''}`}>{t.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              {['Horário', 'Cliente', 'Barbeiro', 'Serviço', 'Status', ''].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>Nenhum agendamento.</td></tr>
            ) : filtered.map(a => (
              <tr key={a.id}>
                <td className="td-w">{a.date === today ? a.time : `${formatDate(a.date)} ${a.time}`}</td>
                <td className="td-w">{a.client?.name || '—'}</td>
                <td>{a.barber.name}</td>
                <td>{a.specialty.name}</td>
                <td>
                  <span className={`tag ${a.status === 'CONFIRMED' ? 'tag-ok' : 'tag-cancel'}`}>
                    {a.status === 'CONFIRMED' ? 'Confirmado' : 'Cancelado'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-icon btn-outline" style={{ width: 30, height: 30, fontSize: '.75rem' }} onClick={() => setDetailId(a.id)}>
                    <i className="fa-solid fa-eye"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`overlay${detailId ? ' open' : ''}`} style={{ display: detailId ? 'flex' : 'none' }}>
        <div className="modal" style={{ maxWidth: 420 }}>
          <div className="modal-head">
            <div className="modal-title">Detalhes do Agendamento</div>
            <button className="modal-x" onClick={() => setDetailId(null)}><i className="fa-solid fa-xmark"></i></button>
          </div>
          {detail && (
            <div>
              <div className="bk-row">
                <span className="bk-lbl"><i className="fa-regular fa-user"></i> Cliente</span>
                <span className="bk-val">{detail.client?.name || '—'}</span>
              </div>
              <div className="bk-row">
                <span className="bk-lbl"><i className="fa-regular fa-envelope"></i> E-mail</span>
                <span className="bk-val">{detail.client?.email || '—'}</span>
              </div>
              <div className="bk-row">
                <span className="bk-lbl"><i className="fa-solid fa-scissors"></i> Barbeiro</span>
                <span className="bk-val">{detail.barber.name}</span>
              </div>
              <div className="bk-row">
                <span className="bk-lbl"><i className="fa-solid fa-star"></i> Serviço</span>
                <span className="bk-val">{detail.specialty.name}</span>
              </div>
              <div className="bk-row">
                <span className="bk-lbl"><i className="fa-regular fa-calendar"></i> Data</span>
                <span className="bk-val">{formatDateFull(detail.date)}</span>
              </div>
              <div className="bk-row">
                <span className="bk-lbl"><i className="fa-regular fa-clock"></i> Horário</span>
                <span className="bk-val">{detail.time}</span>
              </div>
              <div className="bk-row">
                <span className="bk-lbl"><i className="fa-solid fa-circle"></i> Status</span>
                <span className={`tag ${detail.status === 'CONFIRMED' ? 'tag-ok' : 'tag-cancel'}`} style={{ fontSize: '.78rem' }}>
                  {detail.status === 'CONFIRMED' ? 'Confirmado' : 'Cancelado'}
                </span>
              </div>
            </div>
          )}
          <div className="modal-foot">
            <button className="btn btn-outline btn-sm" onClick={() => setDetailId(null)}>Fechar</button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
