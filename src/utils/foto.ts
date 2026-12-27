const LADO_MAXIMO = 300

/** Reduz a imagem para caber em 300x300 e devolve um JPEG em data URL. */
export async function reduzirFoto(arquivo: File): Promise<string> {
  const imagem = await createImageBitmap(arquivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(imagem.width * escala))
  canvas.height = Math.max(1, Math.round(imagem.height * escala))
  const contexto = canvas.getContext('2d')
  if (!contexto) throw new Error('Canvas indisponível.')
  // JPEG não tem transparência: sem o fundo, um PNG recortado ficaria preto.
  contexto.fillStyle = '#faf6ee'
  contexto.fillRect(0, 0, canvas.width, canvas.height)
  contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height)
  imagem.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}
