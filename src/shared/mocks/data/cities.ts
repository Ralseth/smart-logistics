export interface City {
  name: string
  gc_id: number
}

export const CITIES: City[] = [
  { name: 'Москва', gc_id: 100 },
  { name: 'Санкт-Петербург', gc_id: 78 },
  { name: 'Пермь', gc_id: 59 },
  { name: 'Екатеринбург', gc_id: 66 },
  { name: 'Казань', gc_id: 16 },
  { name: 'Новосибирск', gc_id: 54 },
  { name: 'Краснодар', gc_id: 23 },
  { name: 'Нижний Новгород', gc_id: 52 },
  { name: 'Самара', gc_id: 63 },
  { name: 'Ростов-на-Дону', gc_id: 61 },
  { name: 'Челябинск', gc_id: 74 },
  { name: 'Уфа', gc_id: 2 },
]

export function findCityByName(name: string): City | undefined {
  const normalized = name.trim().toLowerCase()
  return CITIES.find((city) => city.name.toLowerCase() === normalized)
}
