import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  UserPlus,
  Tags,
  PlusCircle,
  Wallet,
  PieChart,
  Loader2,
  History,
  Users,
  CheckCircle2,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Transaction,
  People,
  Category,
  TypeTransaction,
  PurposeCategory,
  PeopleReportDTO,
  CategoryReportDTO
} from './types';
import {
  getTransactions,
  createTransaction,
  deleteTransaction,
  getPeople,
  getCategories,
  createPerson,
  createCategory,
  getPeopleReport,
  getCategoryReport,
  deletePerson
} from './api';

type Tab = 'dashboard' | 'people' | 'categories' | 'transactions' | 'reports';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [people, setPeople] = useState<People[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [peopleReport, setPeopleReport] = useState<PeopleReportDTO | null>(null);
  const [categoryReport, setCategoryReport] = useState<CategoryReportDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // --- Estados dos Formulários ---
  const [pName, setPName] = useState('');
  const [pAge, setPAge] = useState('');

  const [cDesc, setCDesc] = useState('');
  const [cPurpose, setCPurpose] = useState<PurposeCategory>(PurposeCategory.Receita);

  const [tDesc, setTDesc] = useState('');
  const [tValue, setTValue] = useState('');
  const [tType, setTType] = useState<TypeTransaction>(TypeTransaction.Despesa);
  const [tPersonId, setTPersonId] = useState('');
  const [tCategoryId, setTCategoryId] = useState('');

  // --- Feedback ---
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [tRes, pRes, cRes, prRes, crRes] = await Promise.all([
        getTransactions(),
        getPeople(),
        getCategories(),
        getPeopleReport(),
        getCategoryReport()
      ]);
      setTransactions(tRes.data);
      setPeople(pRes.data);
      setCategories(cRes.data);
      setPeopleReport(prRes.data);
      setCategoryReport(crRes.data);
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchData();
      setLoading(false);
    };
    init();
  }, []);

  // --- Handlers de Cadastro ---

  const handleCreatePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      setSubmitting(true);
      const age = parseInt(pAge);
      if (isNaN(age)) {
        setError("A idade deve ser um número válido.");
        setSubmitting(false);
        return;
      }
      await createPerson({ name: pName, age });
      setSuccess("Pessoa cadastrada com sucesso!");
      setPName('');
      setPAge('');
      await fetchData();
    } catch (err: any) {
      console.error(err);
      if (!err.response) {
        setError("Erro de Conexão: O servidor não respondeu. Verifique se o Backend está rodando em http://127.0.0.1:5199.");
      } else {
        const msg = err.response?.data;
        setError(typeof msg === 'string' ? msg : JSON.stringify(msg) || "Erro ao cadastrar pessoa.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      setSubmitting(true);
      await createCategory({ description: cDesc, purpose: Number(cPurpose) });
      setSuccess("Categoria cadastrada com sucesso!");
      setCDesc('');
      await fetchData();
    } catch (err: any) {
      console.error(err);
      if (!err.response) {
        setError("Erro de Conexão: O servidor não respondeu. Verifique se o Backend está rodando em http://127.0.0.1:5199.");
      } else {
        const msg = err.response?.data;
        setError(typeof msg === 'string' ? msg : JSON.stringify(msg) || "Erro ao cadastrar categoria.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Converte explicitamente para número para evitar erros de comparação
    const selectedTypeId = Number(tType);
    const selectedPersonId = parseInt(tPersonId);

    // Validação extra no front (conforme regra de negócio)
    const person = people.find(p => p.id === selectedPersonId);
    if (person && person.age < 18 && selectedTypeId === TypeTransaction.Receita) {
      setError("Regra de Negócio: Menores de 18 anos só podem cadastrar despesas.");
      return;
    }

    try {
      setSubmitting(true);
      await createTransaction({
        description: tDesc,
        value: parseFloat(tValue),
        type: selectedTypeId,
        peopleId: selectedPersonId,
        categoryId: parseInt(tCategoryId)
      });
      setSuccess("Transação cadastrada com sucesso!");
      setTDesc('');
      setTValue('');
      setTPersonId('');
      setTCategoryId('');
      await fetchData();
    } catch (err: any) {
      console.error(err);
      if (!err.response) {
        setError("Erro de Conexão: O servidor não respondeu. Verifique se o Backend está rodando em http://127.0.0.1:5199.");
      } else {
        const msg = err.response?.data;
        setError(typeof msg === 'string' ? msg : JSON.stringify(msg) || "Erro ao cadastrar transação.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (id: number) => {
    if (!confirm("Excluir esta transação?")) return;
    await deleteTransaction(id);
    await fetchData();
  };

  const handleDeletePerson = async (id: number) => {
    if (!confirm("Ao excluir a pessoa, todas as suas transações serão apagadas. Continuar?")) return;
    await deletePerson(id);
    await fetchData();
  };

  // --- Filtros ---
  const filteredCategories = categories.filter(c => {
    const transactionType = Number(tType);

    // O backend retorna enums como strings devido ao JsonStringEnumConverter
    // Precisamos mapear para os valores numéricos do nosso PurposeCategory enum
    let cPurpose: number;
    if (typeof c.purpose === 'string') {
      const p = c.purpose as string;
      if (p === 'Receita') cPurpose = 1;
      else if (p === 'Despesa') cPurpose = 0;
      else cPurpose = 2; // Ambas
    } else {
      cPurpose = Number(c.purpose);
    }

    return (transactionType === TypeTransaction.Receita && cPurpose === PurposeCategory.Receita) ||
      (transactionType === TypeTransaction.Despesa && cPurpose === PurposeCategory.Despesa);
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Sidebar de Navegação */}
      <aside className="sidebar">
        <div className="logo mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Wallet size={24} />
          </div>
          FinanceFlow
        </div>

        <nav className="flex flex-col gap-2">
          <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button className={`nav-item ${activeTab === 'people' ? 'active' : ''}`} onClick={() => setActiveTab('people')}>
            <UserPlus size={20} /> Cadastrar Pessoa
          </button>
          <button className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
            <Tags size={20} /> Cadastrar Categoria
          </button>
          <button className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => setActiveTab('transactions')}>
            <PlusCircle size={20} /> Cadastrar Transação
          </button>
          <button className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
            <PieChart size={20} /> Relatórios
          </button>
        </nav>
      </aside>

      {/* Área de Conteúdo */}
      <main className="main-content">
        <header className="mb-10 flex justify-between items-center">
          <h1 className="text-3xl font-extrabold text-slate-900 capitalize">{activeTab}</h1>
          <AnimatePresence>
            {success && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl flex items-center gap-2 border border-emerald-100 font-bold">
                <CheckCircle2 size={18} /> {success}
              </motion.div>
            )}
            {error && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="bg-rose-50 text-rose-600 px-4 py-2 rounded-xl flex items-center gap-2 border border-rose-100 font-bold">
                <AlertCircle size={18} /> {error}
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* --- DASHBOARD --- */}
        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
            <div className="grid grid-3">
              <div className="card shadow-md">
                <p className="text-xs uppercase font-bold text-slate-400 mb-2">Total Receitas</p>
                <div className="stat-value text-emerald-600">R$ {peopleReport?.grandTotalRevenue.toLocaleString('pt-BR')}</div>
              </div>
              <div className="card shadow-md">
                <p className="text-xs uppercase font-bold text-slate-400 mb-2">Total Despesas</p>
                <div className="stat-value text-rose-600">R$ {peopleReport?.grandTotalExpense.toLocaleString('pt-BR')}</div>
              </div>
              <div className="card shadow-md bg-indigo-600 text-white">
                <p className="text-xs uppercase font-bold opacity-70 mb-2">Saldo Líquido</p>
                <div className="stat-value">R$ {peopleReport?.grandNetBalance.toLocaleString('pt-BR')}</div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><History /> Últimas Transações</h3>
              <table className="table">
                <thead><tr><th>Descrição</th><th>Pessoa</th><th>Categoria</th><th>Valor</th><th>Ação</th></tr></thead>
                <tbody>
                  {transactions.slice().reverse().map(t => (
                    <tr key={t.id}>
                      <td className="font-bold">{t.description}</td>
                      <td>{t.people?.name}</td>
                      <td>{t.category?.description}</td>
                      <td className={`font-black ${t.type === TypeTransaction.Receita ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {t.type === TypeTransaction.Receita ? '+' : '-'} R$ {t.value.toLocaleString('pt-BR')}
                      </td>
                      <td><button onClick={() => handleDeleteTransaction(t.id)} className="text-rose-400 hover:text-rose-600"><Trash2 size={18} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* --- CADASTRO PESSOA --- */}
        {activeTab === 'people' && (
          <div className="max-w-2xl mx-auto">
            <div className="card shadow-xl">
              <h3 className="text-xl font-bold mb-8 flex items-center gap-2"><UserPlus className="text-indigo-600" /> Cadastrar Nova Pessoa</h3>
              <form onSubmit={handleCreatePerson} className="space-y-6">
                <div>
                  <label className="label">Nome da Pessoa</label>
                  <input className="input" maxLength={200} placeholder="Nome completo" value={pName} onChange={e => setPName(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Idade</label>
                  <input type="number" className="input" placeholder="Ex: 30" value={pAge} onChange={e => setPAge(e.target.value)} required min="0" />
                </div>
                <button type="submit" className="btn btn-primary w-full py-4 text-lg" disabled={submitting}>
                  {submitting ? <Loader2 className="animate-spin" /> : 'Salvar Cadastro'}
                </button>
              </form>
            </div>

            <div className="mt-10 card">
              <h4 className="font-bold mb-4">Pessoas Cadastradas</h4>
              <ul className="divide-y">
                {people.map(p => (
                  <li key={p.id} className="py-3 flex justify-between items-center">
                    <span>{p.name} ({p.age} anos)</span>
                    <button onClick={() => handleDeletePerson(p.id)} className="text-slate-300 hover:text-rose-500"><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* --- CADASTRO CATEGORIA --- */}
        {activeTab === 'categories' && (
          <div className="max-w-2xl mx-auto">
            <div className="card shadow-xl">
              <h3 className="text-xl font-bold mb-8 flex items-center gap-2"><Tags className="text-indigo-600" /> Cadastrar Nova Categoria</h3>
              <form onSubmit={handleCreateCategory} className="space-y-6">
                <div>
                  <label className="label">Descrição da Categoria</label>
                  <input className="input" maxLength={400} placeholder="Ex: Alimentação, Lazer..." value={cDesc} onChange={e => setCDesc(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Funcionalidade (Finalidade)</label>
                  <select className="input" value={cPurpose} onChange={e => setCPurpose(Number(e.target.value))}>
                    <option value={PurposeCategory.Receita}>Receita</option>
                    <option value={PurposeCategory.Despesa}>Despesa</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary w-full py-4 text-lg" disabled={submitting}>
                  {submitting ? <Loader2 className="animate-spin" /> : 'Salvar Categoria'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* --- CADASTRO TRANSAÇÃO --- */}
        {activeTab === 'transactions' && (
          <div className="max-w-2xl mx-auto">
            <div className="card shadow-xl">
              <h3 className="text-xl font-bold mb-8 flex items-center gap-2"><PlusCircle className="text-indigo-600" /> Nova Transação Financeira</h3>
              <form onSubmit={handleCreateTransaction} className="space-y-6">
                <div>
                  <label className="label">Descrição</label>
                  <input className="input" placeholder="Ex: Supermercado" value={tDesc} onChange={e => setTDesc(e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Valor</label>
                    <input type="number" step="0.01" className="input" placeholder="0,00" value={tValue} onChange={e => setTValue(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Tipo</label>
                    <select className="input" value={tType} onChange={e => {
                      setTType(Number(e.target.value));
                      setTCategoryId(''); // Limpa categoria ao mudar tipo para forçar re-seleção válida
                    }}>
                      <option value={TypeTransaction.Receita}>Receita</option>
                      <option value={TypeTransaction.Despesa}>Despesa</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Pessoa Responsável</label>
                  <select className="input" value={tPersonId} onChange={e => setTPersonId(e.target.value)} required>
                    <option value="">Selecione...</option>
                    {people.map(p => <option key={p.id} value={p.id}>{p.name} ({p.age} anos)</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-indigo-700 font-bold">Categoria (Restrita pelo Tipo)</label>
                  <select className="input border-indigo-200" value={tCategoryId}
                    onChange={e => setTCategoryId(e.target.value)}
                    required
                  >
                    <option value="">Selecione...</option>
                    {Array.from(new Map(filteredCategories.map(c => {
                      const label = typeof c.purpose === 'string' ? c.purpose : (c.purpose === PurposeCategory.Receita ? 'Receita' : 'Despesa');
                      return [label, c];
                    })).values()).map(c => (
                      <option key={c.id} value={c.id}>
                        {typeof c.purpose === 'string' ? c.purpose : (c.purpose === PurposeCategory.Receita ? 'Receita' : 'Despesa')}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">Exibindo apenas as categorias de {Number(tType) === TypeTransaction.Receita ? 'Receita' : 'Despesa'}.</p>
                </div>
                <button type="submit" className="btn btn-primary w-full py-4 text-lg" disabled={submitting}>
                  {submitting ? <Loader2 className="animate-spin" /> : 'Confirmar Lançamento'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* --- RELATÓRIOS --- */}
        {activeTab === 'reports' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
              <div className="card">
                <h3 className="font-bold text-lg mb-6">Totais por Membro</h3>
                {peopleReport?.people.map(p => (
                  <div key={p.personId} className="flex justify-between py-3 border-b">
                    <span className="font-medium text-slate-700">{p.name}</span>
                    <div className="text-right">
                      <div className={`font-bold ${p.balance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>R$ {p.balance.toLocaleString('pt-BR')}</div>
                      <div className="text-[10px] text-slate-400">Rec: {p.totalRevenue} | Des: {p.totalExpense}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="card">
                <h3 className="font-bold text-lg mb-6">Totais por Categoria</h3>
                {categoryReport?.categories.map((c, index) => (
                  <div key={`${c.description}-${index}`} className="flex justify-between py-3 border-b">
                    <span className="font-medium text-slate-700">{c.description}</span>
                    <span className="font-bold text-indigo-600">R$ {c.balance.toLocaleString('pt-BR')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
