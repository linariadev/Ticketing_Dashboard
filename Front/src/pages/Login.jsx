import { useLocation, useNavigate } from 'react-router-dom'
import { t } from '../i18n'
import Identity from '../Identity'

export default function Login() {
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/account/profile'
  return <Identity title={t('Se connecter')} action={t('Se connecter')} onDone={() => navigate(from, { replace: true })} />
}
