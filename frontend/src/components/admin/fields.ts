import type { AdminField } from './AdminResourcePage'
import { mediaMimeTypes } from '../../../../backend/src/domain/media.js'
export const editorialStatus: AdminField = {
  name: 'status', label: 'O que fazer ao salvar?', type: 'publication', required: true,
  options: [{ value: 'PUBLICADO', label: 'Publicar no site' }, { value: 'RASCUNHO', label: 'Salvar rascunho' }, { value: 'ARQUIVADO', label: 'Retirar do site' }],
}
export const imageAccept = mediaMimeTypes.image.join(',')
