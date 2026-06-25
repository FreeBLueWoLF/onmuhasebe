/**
 * Cari Yönetimi Sayfası
 * /cari - Cari kart listesi ve yönetimi
 */

'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { formatTL, formatDate, getRiskColor, getRiskLabel } from '@/lib/utils'

// API çağrıları
async function fetchCariler(page = 1, limit = 10, search = '') {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    search,
  })
  
  const res = await fetch(`/api/cari?${params}`)
  if (!res.ok) throw new Error('Cari listesi yüklenemedi')
  return res.json()
}

async function deleteCari(id: string) {
  const res = await fetch(`/api/cari/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.message || 'Silme işlemi başarısız')
  }
  return res.json()
}

export default function CariPage() {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [selectedTur, setSelectedTur] = useState<string>('')
  const queryClient = useQueryClient()
  
  // Cari listesini getir
  const { data, isLoading, error } = useQuery({
    queryKey: ['cariler', page, limit, search, selectedTur],
    queryFn: () => fetchCariler(page, limit, search),
  })
  
  // Silme mutation
  const deleteMutation = useMutation({
    mutationFn: deleteCari,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cariler'] })
      alert('Cari kart başarıyla silindi')
    },
    onError: (error) => {
      alert(error.message)
    },
  })
  
  const handleDelete = (id: string, ad: string) => {
    if (confirm(`${ad} isimli cari kartı silmek istediğinize emin misiniz?`)) {
      deleteMutation.mutate(id)
    }
  }
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {(error as Error).message}
      </div>
    )
  }
  
  const cariler = data?.data || []
  const pagination = data?.pagination || {}
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cari Yönetimi</h1>
          <p className="text-sm text-gray-500 mt-1">Müşteri, tedarikçi ve alt yüklenici kartlarını yönetin</p>
        </div>
        <button
          onClick={() => window.location.href = '/cari/yeni'}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Yeni Cari
        </button>
      </div>
      
      {/* Filtreler */}
      <form onSubmit={handleSearch} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Cari adı, kodu, vergi no ile ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={selectedTur}
            onChange={(e) => setSelectedTur(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tüm Türler</option>
            <option value="MUSTERI">Müşteri</option>
            <option value="TEDARIKCI">Tedarikçi</option>
            <option value="ALT_YUKLENICI">Alt Yüklenici</option>
          </select>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Ara
          </button>
          <button
            type="button"
            onClick={() => { setSearch(''); setSelectedTur(''); setPage(1); }}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg"
          >
            Temizle
          </button>
        </div>
      </form>
      
      {/* Tablo */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kod</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ad</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tür</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vergi No</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefon</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bakiye</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Limit</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hareket</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {cariler.map((cari: any) => (
              <tr key={cari.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{cari.kod}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{cari.ad}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    cari.tur === 'MUSTERI' ? 'bg-green-100 text-green-800' :
                    cari.tur === 'TEDARIKCI' ? 'bg-blue-100 text-blue-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {cari.tur === 'MUSTERI' ? 'Müşteri' :
                     cari.tur === 'TEDARIKCI' ? 'Tedarikçi' : 'Alt Yüklenici'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{cari.vergiNo || '-'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{cari.telefon || '-'}</td>
                <td className={`px-4 py-3 text-sm font-medium ${cari.bakiye > 0 ? 'text-red-600' : cari.bakiye < 0 ? 'text-green-600' : 'text-gray-500'}`}>
                  {formatTL(cari.bakiye)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{formatTL(cari.limit)}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(cari.riskSkoru || 0)}`}>
                    {getRiskLabel(cari.riskSkoru || 0)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{cari._count?.hareketler || 0}</td>
                <td className="px-4 py-3 text-sm text-right space-x-2">
                  <a href={`/cari/${cari.id}`} className="text-blue-600 hover:text-blue-900">Detay</a>
                  <button onClick={() => handleDelete(cari.id, cari.ad)} className="text-red-600 hover:text-red-900">Sil</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {cariler.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="mt-2">Kayıt bulunamadı</p>
          </div>
        )}
      </div>
      
      {/* Sayfalama */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-500">
            Toplam {pagination.total} kayıttan {((page - 1) * limit) + 1} - {Math.min(page * limit, pagination.total)} arası gösteriliyor
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Önceki
            </button>
            <button
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Sonraki
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
