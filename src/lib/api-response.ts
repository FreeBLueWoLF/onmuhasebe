/**
 * API Response Helper Functions
 * Standart API yanıtları için yardımcı fonksiyonlar
 */

import { NextResponse } from 'next/server'

/**
 * Başarılı yanıt (200 OK)
 */
export function successResponse<T>(data: T, message?: string) {
  return NextResponse.json({
    success: true,
    message: message || 'İşlem başarılı',
    data,
  })
}

/**
 * Oluşturma başarılı (201 Created)
 */
export function createdResponse<T>(data: T, message?: string) {
  return NextResponse.json(
    {
      success: true,
      message: message || 'Kayıt oluşturuldu',
      data,
    },
    { status: 201 }
  )
}

/**
 * Hata yanıtı (400 Bad Request)
 */
export function badRequestResponse(message: string, errors?: unknown[]) {
  return NextResponse.json(
    {
      success: false,
      message,
      errors: errors || [],
    },
    { status: 400 }
  )
}

/**
 * Yetkisiz erişim (401 Unauthorized)
 */
export function unauthorizedResponse(message = 'Yetkisiz erişim') {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 401 }
  )
}

/**
 * Yetki yok (403 Forbidden)
 */
export function forbiddenResponse(message = 'Bu işlem için yetkiniz yok') {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 403 }
  )
}

/**
 * Kayıt bulunamadı (404 Not Found)
 */
export function notFoundResponse(message = 'Kayıt bulunamadı') {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 404 }
  )
}

/**
 * Sunucu hatası (500 Internal Server Error)
 */
export function errorResponse(message = 'Bir hata oluştu', error?: unknown) {
  console.error('API Error:', error)
  return NextResponse.json(
    {
      success: false,
      message,
      error: process.env.NODE_ENV === 'development' ? String(error) : undefined,
    },
    { status: 500 }
  )
}

/**
 * Validation hatası (422 Unprocessable Entity)
 */
export function validationResponse(errors: Array<{ field: string; message: string }>) {
  return NextResponse.json(
    {
      success: false,
      message: 'Validasyon hatası',
      errors,
    },
    { status: 422 }
  )
}

/**
 * Pagination helper
 */
export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export function getPaginationParams(searchParams: URLSearchParams): PaginationParams {
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  const search = searchParams.get('search') || ''
  const sortBy = searchParams.get('sortBy') || 'createdAt'
  const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc'

  return {
    page: Math.max(1, page),
    limit: Math.min(100, Math.max(1, limit)),
    search,
    sortBy,
    sortOrder,
  }
}

/**
 * Paginated response
 */
export function paginatedResponse<T>(data: T[], total: number, params: PaginationParams) {
  return NextResponse.json({
    success: true,
    data,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.ceil(total / params.limit),
      hasMore: params.page * params.limit < total,
    },
  })
}
