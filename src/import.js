import Papa from 'papaparse'

export function skuFrom(value = '') {
  const sku = value.trim().toUpperCase()
  if (!/^[A-Z0-9][A-Z0-9._-]{0,59}$/.test(sku)) {
    throw new Error('Informe um código com até 60 caracteres, usando letras, números, ponto, hífen ou sublinhado.')
  }
  return sku
}

export function priceFrom(value = '') {
  const text = value.trim().replace(/^R\$\s*/, '')
  const format = text.includes(',') ? /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})$/ : /^\d+(?:\.\d{1,2})?$/
  if (!format.test(text)) throw new Error('Informe um preço válido, como 49,90.')
  const normalized = text.includes(',') ? text.replaceAll('.', '').replace(',', '.') : text
  const cents = Math.round(Number(normalized) * 100)
  if (cents > 99999999) throw new Error('O preço deve ser menor que R$ 1.000.000,00.')
  return cents
}

export function photoUrlFrom(value = '') {
  if (!value.trim()) return ''
  try {
    const url = new URL(value.trim())
    if (url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 2048) return url.href
  } catch {
    // Use a consistent validation message.
  }
  throw new Error('Informe um endereço HTTPS válido para a foto.')
}

const headerNames = {
  codigo: 'sku',
  nome: 'name',
  categoria: 'category',
  volume: 'volume',
  preco: 'price_cents',
  descricao: 'description',
  modo_de_uso: 'usage',
  foto_url: 'photo_url',
  publicado: 'published'
}

export function parseCatalogCsv(content, existing) {
  const { data, errors, meta } = Papa.parse(content, {
    header: true,
    skipEmptyLines: 'greedy',
    delimitersToGuess: [',', ';', '\t'],
    transformHeader: header => header.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
  })
  const required = ['codigo', 'nome', 'categoria', 'preco']
  if (required.some(field => !meta.fields?.includes(field))) {
    throw new Error('Use uma planilha com as colunas codigo, nome, categoria e preco.')
  }
  if (errors.length || Object.keys(meta.renamedHeaders || {}).length) {
    throw new Error('Confira se cada linha tem o mesmo número de colunas e se os cabeçalhos aparecem uma vez.')
  }
  if (!data.length || data.length > 2000) throw new Error('Use um arquivo com 1 a 2.000 produtos por importação.')
  const previous = new Map(existing.map(product => [product.sku, product]))
  const codes = new Set()
  return data.map((row, index) => {
    try {
      const sku = skuFrom(row.codigo)
      if (codes.has(sku)) throw new Error('Código repetido na planilha.')
      codes.add(sku)
      const prior = previous.get(sku)
      const values = {
        sku,
        name: '',
        category: '',
        volume: '',
        price_cents: 0,
        description: '',
        usage: '',
        photo_url: '',
        photo_path: '',
        published: false
      }
      for (const key of Object.keys(values)) {
        if (prior) values[key] = prior[key]
      }
      for (const [header, key] of Object.entries(headerNames)) {
        if (header !== 'codigo' && row[header] !== undefined) values[key] = row[header].trim()
      }
      values.price_cents = priceFrom(row.preco)
      values.photo_url = photoUrlFrom(values.photo_url)
      const visibility = row.publicado?.trim().toLowerCase()
      if (visibility && !['sim', 'não', 'nao'].includes(visibility)) throw new Error('Use “sim” ou “não” em publicado.')
      values.published = visibility ? visibility === 'sim' : prior?.published ?? false
      if (!values.name || !values.category || values.name.length > 180 || values.category.length > 100) {
        throw new Error('Preencha nome e categoria com até 180 e 100 caracteres.')
      }
      if (values.volume.length > 80 || values.description.length > 3000 || values.usage.length > 3000) {
        throw new Error('Reduza o volume, a descrição ou o modo de uso.')
      }
      return values
    } catch (error) {
      throw new Error('Registro ' + (index + 1) + ': ' + error.message)
    }
  })
}
