import type { AdminField } from './AdminResourcePage'
import { mediaMimeTypes } from '../../../../backend/src/domain/media.js'
export const editorialStatus: AdminField = {
  name: 'status', label: 'O que fazer ao salvar?', type: 'publication', required: true,
  options: [{ value: 'PUBLICADO', label: 'Mostrar no site' }, { value: 'RASCUNHO', label: 'Salvar sem publicar' }, { value: 'ARQUIVADO', label: 'Retirar do site' }],
}
export const imageAccept = mediaMimeTypes.image.join(',')
