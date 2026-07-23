import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Dashboard() {
  const navigate = useNavigate();
  
  const [histories, setHistories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [durationInput, setDurationInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchHistories = async () => {
    try {
      // Menggunakan instance api (token & refresh token otomatis ditangani interceptor)
      const response = await api.get('/jobs/history');

      const rawData = response.data.data;
      const dataList = Array.isArray(rawData) ? rawData : (rawData?.data || []);
      setHistories(dataList);

    } catch (err) {
      setError('Gagal memuat data riwayat dari server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistories();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const durasiValue = parseInt(durationInput);

    if (isNaN(durasiValue) || durasiValue < 10) {
      alert('Durasi minimal harus 10 detik.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/jobs', { durasi: durasiValue });
      
      setDurationInput('');
      fetchHistories(); 
    } catch (err) {
      alert('Gagal menambahkan tugas baru. Pastikan durasi minimal 10.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-5xl rounded-lg bg-white p-6 shadow-md">
        
        <div className="mb-6 flex items-center justify-between border-b pb-4">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard & History</h1>
          <button
            onClick={handleLogout}
            className="rounded bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        {error && <div className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">{error}</div>}

        <form onSubmit={handleCreateTask} className="mb-8 flex gap-2">
          <input
            type="number"
            min="10"
            value={durationInput}
            onChange={(e) => setDurationInput(e.target.value)}
            placeholder="Masukkan durasi scroll (detik, min 10)..."
            className="flex-1 rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded bg-blue-600 px-5 py-2 text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Mengirim...' : 'Tambah Tugas'}
          </button>
        </form>

        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 font-semibold text-gray-700">#</th>
                <th className="px-4 py-3 font-semibold text-gray-700">Durasi Diminta (detik)</th>
                <th className="px-4 py-3 font-semibold text-gray-700">Status</th>
                <th className="px-4 py-3 font-semibold text-gray-700">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan="4" className="py-6 text-center text-gray-500">Memuat data...</td>
                </tr>
              ) : histories.length > 0 ? (
                histories.map((item, index) => (
                  <tr key={item.id || index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">{index + 1}</td>
                    <td className="px-4 py-3 text-gray-800 font-medium">{item.requested_duration || '-'} detik</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded px-2 py-1 text-xs font-semibold ${
                        item.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{item.created_at ? new Date(item.created_at).toLocaleString() : '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-6 text-center text-gray-500">Belum ada riwayat data tersimpan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}