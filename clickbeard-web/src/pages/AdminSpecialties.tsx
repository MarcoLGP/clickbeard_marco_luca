import { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { listSpecialties, createSpecialty, deleteSpecialty } from '../services/specialties';
import type { Specialty } from '../services/specialties';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';

export default function AdminSpecialties() {
  const { toast } = useToast();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listSpecialties().then(setSpecialties).catch(() => {});
    listBarbers().then(setBarbers).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name) { toast('Digite o nome da especialidade.', 'warn'); return; }
    setLoading(true);
    try {
      const spec = await createSpecialty(name);
      setSpecialties(prev => [...prev, spec]);
      toast(`Especialidade "${name}" adicionada!`);
      setShowModal(false);
      setName('');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao adicionar.', 'err');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Excluir "${name}"?`)) return;
    try {
      await deleteSpecialty(id);
      setSpecialties(prev => prev.filter(s => s.id !== id));
      toast(`${name} removida.`);
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao excluir.', 'err');
    }
  }

  function barberCount(specId: number) {
    return barbers.filter(b => b.specialties.some(s => s.id === specId)).length;
  }

  return (
    <div className="page active" style={{ animation: 'fadeUp .35s ease' }}>
      <div className="sec-head" style={{ marginBottom: 24 }}>
        <div className="sec-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Especialidades
            </div>
            <div style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginTop: 2 }}>Serviços oferecidos</div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => setShowModal(true)}>
            <i className="fa-solid fa-plus"></i> Nova Especialidade
          </button>
        </div>
      </div>

      <div className="tbl-wrap" style={{
        background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
        borderRadius: 8, overflow: 'hidden'
      }}>
        {specialties.length === 0 ? (
          <div className="empty" style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            <i className="fa-solid fa-star" style={{ fontSize: '2.4rem', color: 'var(--smoke)', marginBottom: 12, display: 'block' }}></i>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Nenhuma especialidade</h3>
            <p style={{ fontSize: '.82rem' }}>Adicione serviços para oferecer.</p>
          </div>
        ) : specialties.map(s => {
          const bc = barberCount(s.id);
          return (
            <div key={s.id} className="spec-item" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 18px', borderBottom: '1px solid var(--divider-color)',
              transition: '.1s'
            }}>
              <div className="spec-left" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8, background: 'rgba(201,168,76,.08)',
                  color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.9rem'
                }}>
                  <i className="fa-solid fa-cut"></i>
                </div>
                <div>
                  <div style={{ fontSize: '.88rem', fontWeight: 600 }}>{s.name}</div>
                  <div style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>{bc} barbeiro(s)</div>
                </div>
              </div>
              <button className="btn btn-icon btn-outline" onClick={() => handleDelete(s.id, s.name)}
                style={{ width: 28, height: 28, fontSize: '.7rem', color: 'var(--rust)', borderColor: 'rgba(196,92,58,.25)' }}>
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      <div className={`overlay${showModal ? ' open' : ''}`}
        style={{ display: showModal ? 'flex' : 'none' }}>
        <div className="modal">
          <div className="modal-head">
            <div className="modal-title">Nova Especialidade</div>
            <button className="modal-x" onClick={() => setShowModal(false)}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Nome</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Ex: Corte Degradê" required />
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowModal(false)}>Cancelar</button>
              <button type="submit" className="btn btn-gold btn-sm" disabled={loading}>
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-plus"></i>}
                Adicionar
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .spec-item:last-child { border-bottom: none !important; }
        .spec-item:hover { background: var(--table-header-bg); }
      `}</style>
    </div>
  );
}
