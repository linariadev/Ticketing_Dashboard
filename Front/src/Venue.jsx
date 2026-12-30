import { useEffect, useState } from 'react'
import useWiki from './useWiki'
import { t } from './i18n'

const cities = { Tanger: [35.77, -5.8], Benslimane: [33.61, -7.12], Rabat: [34.02, -6.84], Marrakech: [31.63, -8], Agadir: [30.43, -9.6], Casablanca: [33.57, -7.59], Fès: [34.03, -5] }
const stadiums = {
  'Grand Stade de Tanger': ['Ibn Batouta Stadium', 'À Tanger, près du détroit. Prévoyez une veste le soir.'],
  'Grand Stade Hassan II': ['Hassan II Stadium', 'Projet géant près de Casablanca. Anticipez le trajet depuis la ville.'],
  'Stade Moulay Abdellah': ['Prince Moulay Abdellah Stadium', 'Le grand stade de la capitale.'],
  'Grand Stade de Marrakech': ['Marrakesh Stadium', 'Été très chaud : hydratez-vous avant d’entrer.'],
  'Grand Stade d’Agadir': ['Adrar Stadium', 'Stade d’Agadir, entouré de collines.'],
}

export function Weather({ city, date }) {
  const [w, setW] = useState()
  useEffect(() => {
    const [lat, lon] = cities[city], day = '2025' + date.slice(4, 10)
    setW(undefined)
    fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${day}&end_date=${day}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`)
      .then(r => r.json()).then(d => setW({ max: d.daily.temperature_2m_max[0], min: d.daily.temperature_2m_min[0], rain: d.daily.precipitation_sum[0] }))
      .catch(() => setW(null))
  }, [city, date])
  return <div className="box"><h3>{t('Météo à {city}', { city })}</h3>
    {w === undefined ? <p>{t('Chargement…')}</p> : w === null ? <p>{t('Météo indisponible pour le moment.')}</p> : <>
      <div className="temp">{Math.round(w.max)}°C</div><p>{t('weather_summary', { min: Math.round(w.min), rain: w.rain })}</p>
      <p><b>{t('Conseil :')}</b> {t(w.rain > 1 ? 'prenez un imperméable.' : w.max > 30 ? 'casquette, eau et crème solaire.' : w.min < 14 ? 'prévoyez une veste.' : 'conditions agréables, venez léger.')}</p>
      <small>{t('Relevé à la même date en 2025, pas une prévision.')}</small></>}
  </div>
}

export default function Venue({ e }) {
  const [wiki, tip] = stadiums[e.venue] || []
  const photo = useWiki(wiki ? ['en:' + wiki] : [])
  const [sat, setSat] = useState(true)
  const [gate, setGate] = useState('Nord')
  const gates = { Nord: 'Portes A-C, tribune nord', Sud: 'Portes D-F, tribune sud', Est: 'Portes G-H, familles', Ouest: 'Porte VIP et accès mobilité réduite' }
  return <>
    <div className="two">
      <div className="box"><h3>{e.venue}</h3>{photo && <><img className="stadium" src={photo} alt={e.venue} /><a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(wiki)}`}>{t('Source photo : Wikipédia')}</a></>}<p>{tip && t(tip)}</p></div>
      <div className="box"><div className="row top"><h3>{t('Plan d’accès')}</h3><button className="ghost" onClick={() => setSat(!sat)}>{t(sat ? 'Voir le plan des rues' : 'Voir le satellite')}</button></div><iframe title={t('Carte')} loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(`${e.venue}, ${e.city}, Maroc`)}&t=${sat ? 'k' : 'm'}&z=16&output=embed`} /></div>
    </div>
    <div className="two">
      {cities[e.city] && <Weather city={e.city} date={e.date} />}
      <div className="box"><h3>{t('Entrées')}</h3><div className="gates">{Object.keys(gates).map(g => <button key={g} className={g === gate ? 'btn' : 'ghost'} onClick={() => setGate(g)}>{t(g)}</button>)}</div>
        <p><b>{t(gates[gate])}</b></p><p>{t('Ouverture 2 h avant le début.')}</p><ul><li>{t('Billet QR et pièce d’identité')}</li><li>{t('Interdits : bouteilles en verre, fumigènes')}</li><li>{t('Arrivez tôt et préférez les transports ou navettes')}</li></ul><small>{t('Plan et règles fictifs, pour la démo.')}</small></div>
    </div>
  </>
}
