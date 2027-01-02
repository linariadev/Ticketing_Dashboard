const rates = { MAD: 1, EUR: 0.093, USD: 0.108 } // taux de démo, approximatifs
export const getPref = (key, def) => localStorage.getItem(key) || def
export function money(mad) {
  const c = getPref('currency', 'MAD')
  return `${c === 'MAD' ? Math.round(mad) : (mad * rates[c]).toFixed(2)} ${c}`
}
export function dateLocale() {
  const l = getPref('lang', 'fr')
  return l === 'en' ? 'en-GB' : l === 'ar' ? 'ar-MA' : 'fr-MA'
}

const words = {
  // Navigation & Header
  'ArenaPass Maroc': ['ArenaPass Morocco', 'أرينا باس المغرب'],
  'Événements': ['Events', 'الفعاليات'],
  'Revente': ['Resale', 'إعادة البيع'],
  'À propos': ['About', 'حول'],
  'Rechercher (ville, artiste…)': ['Search (city, artist…)', 'ابحث (المدينة، الفنان…)'],
  'Rechercher': ['Search', 'بحث'],
  'Mode sombre': ['Dark mode', 'الوضع الداكن'],
  'Mon compte': ['My account', 'حسابي'],

  // Preferences
  'Préférences': ['Preferences', 'التفضيلات'],
  'Langue': ['Language', 'اللغة'],
  'Devise': ['Currency', 'العملة'],
  'Appliquer': ['Apply', 'تطبيق'],

  // Categories
  'Football': ['Football', 'كرة القدم'],
  'Basket': ['Basketball', 'كرة السلة'],
  'Concerts': ['Concerts', 'الحفلات'],
  'Tous': ['All', 'الكل'],

  // Common actions & states
  'Réserver': ['Book', 'احجز'],
  'À partir de': ['From', 'ابتداءً من'],
  '← Retour': ['← Back', '→ رجوع'],
  'Retour': ['Back', 'رجوع'],
  'Favori': ['Favorite', 'مفضلة'],
  'Voir l’événement': ['View event', 'عرض الفعالية'],
  'Voir les événements': ['Browse events', 'تصفح الفعاليات'],
  'Chargement…': ['Loading…', 'جارٍ التحميل…'],
  'Continuer': ['Continue', 'متابعة'],
  'Réessayer': ['Retry', 'إعادة المحاولة'],
  'Annuler': ['Cancel', 'إلغاء'],
  'Plein écran': ['Fullscreen', 'ملء الشاشة'],
  'Aucun événement trouvé.': ['No events found.', 'لم يتم العثور على فعاليات.'],
  'Aucun événement pour le moment.': ['No events right now.', 'لا توجد فعاليات حالياً.'],
  'Impossible de charger les événements. Rechargez la page.': ['Unable to load events. Please reload the page.', 'تعذر تحميل الفعاليات. أعد تحميل الصفحة.'],
  'Le serveur ne répond pas. Réessayez.': ['The server is not responding. Please try again.', 'الخادم لا يستجيب. حاول مرة أخرى.'],

  // Home
  'Le Maroc vibre en live': ['Morocco lives in concert & sports', 'المغرب ينبض بالحياة مباشرة'],

  // Events filter & sort
  'Toutes les villes': ['All cities', 'كل المدن'],
  'Ville': ['City', 'المدينة'],
  'Tri': ['Sort', 'الترتيب'],
  'Par date': ['By date', 'حسب التاريخ'],
  'Par prix': ['By price', 'حسب السعر'],

  // Event detail
  'Événement introuvable.': ['Event not found.', 'الفعالية غير موجودة.'],
  'Temps écoulé : vos places ont été libérées. Vous pouvez recommencer.': ['Time expired: your seats have been released. You can start again.', 'انتهى الوقت: تم تحرير مقاعدك. يمكنك البدء من جديد.'],
  'Catégories de billets': ['Ticket categories', 'فئات التذاكر'],
  'Cat 1': ['Cat 1', 'الفئة 1'],
  'Cat 2': ['Cat 2', 'الفئة 2'],
  'Cat 3': ['Cat 3', 'الفئة 3'],
  'about_desc': ['Experience {title} in {city}, at {venue}, in a unique atmosphere.', 'استمتع بـ {title} في {city}، بـ {venue}، في أجواء استثنائية.'],
  'Conditions générales': ['Terms & conditions', 'الشروط العامة'],
  'Chaque personne doit avoir son billet et occuper la place indiquée.': ['Each person must hold a ticket and occupy the assigned seat.', 'يجب أن يتوفر كل شخص على تذكرته وأن يجلس في المقعد المحدد.'],
  'Les mineurs doivent être accompagnés d’un adulte.': ['Minors must be accompanied by an adult.', 'يجب أن يكون القاصرون مرفوقين بشخص بالغ.'],
  'En cas d’annulation, le billet est remboursé hors frais de service.': ['If cancelled, the ticket is refunded excluding service fees.', 'في حالة الإلغاء، يتم استرداد ثمن التذكرة باستثناء رسوم الخدمة.'],
  'Vous aimerez aussi': ['You may also like', 'قد يعجبك أيضاً'],

  // Countdown
  'jours': ['days', 'أيام'],
  'heures': ['hours', 'ساعات'],
  'min': ['min', 'دقيقة'],
  'sec': ['sec', 'ثانية'],

  // Venue & Weather
  'Météo à {city}': ['Weather in {city}', 'الطقس في {city}'],
  'Météo indisponible pour le moment.': ['Weather unavailable right now.', 'الطقس غير متاح حالياً.'],
  'weather_summary': ['Low {min}°C, rain {rain} mm', 'الصغرى {min}°م، أمطار {rain} ملم'],
  'Conseil :': ['Tip:', 'نصيحة:'],
  'prenez un imperméable.': ['bring a raincoat.', 'أحضر معطفاً واقياً من المطر.'],
  'casquette, eau et crème solaire.': ['hat, water, and sunscreen.', 'قبعة وماء وواقي شمس.'],
  'prévoyez une veste.': ['bring a jacket.', 'أحضر سترة.'],
  'conditions agréables, venez léger.': ['pleasant weather, travel light.', 'طقس لطيف، ارتدِ ملابس خفيفة.'],
  'Relevé à la même date en 2025, pas une prévision.': ['Recorded on the same date in 2025, not a forecast.', 'مسجل في نفس التاريخ من سنة 2025، وليس توقعاً.'],
  'Source photo : Wikipédia': ['Photo source: Wikipedia', 'مصدر الصورة: ويكيبيديا'],
  'Plan d’accès': ['Access map', 'خريطة الوصول'],
  'Voir le plan des rues': ['View street map', 'عرض خريطة الشوارع'],
  'Voir le satellite': ['View satellite', 'عرض القمر الصناعي'],
  'Carte': ['Map', 'خريطة'],
  'Entrées': ['Entrances', 'المداخل'],
  'Nord': ['North', 'الشمال'],
  'Sud': ['South', 'الجنوب'],
  'Est': ['East', 'الشرق'],
  'Ouest': ['West', 'الغرب'],
  'Portes A-C, tribune nord': ['Gates A-C, north stand', 'البوابات A-C، المدرج الشمالي'],
  'Portes D-F, tribune sud': ['Gates D-F, south stand', 'البوابات D-F، المدرج الجنوبي'],
  'Portes G-H, familles': ['Gates G-H, families', 'البوابات G-H، العائلات'],
  'Porte VIP et accès mobilité réduite': ['VIP gate and accessible entrance', 'بوابة كبار الشخصيات ومدخل ذوي الاحتياجات الخاصة'],
  'Ouverture 2 h avant le début.': ['Gates open 2 hours before start.', 'تفتح الأبواب قبل ساعتين من البداية.'],
  'Billet QR et pièce d’identité': ['QR ticket and ID', 'تذكرة QR وبطاقة الهوية'],
  'Interdits : bouteilles en verre, fumigènes': ['Prohibited: glass bottles, flares', 'ممنوع: القنينات الزجاجية، الشهب الاصطناعية'],
  'Arrivez tôt et préférez les transports ou navettes': ['Arrive early and prefer public transit or shuttles', 'احضر باكراً واستعمل النقل العمومي أو الحافلات'],
  'Plan et règles fictifs, pour la démo.': ['Sample map and rules for demo purposes.', 'خريطة وقواعد تجريبية لأغراض العرض.'],
  'À Tanger, près du détroit. Prévoyez une veste le soir.': ['In Tangier, near the strait. Bring a jacket for the evening.', 'في طنجة، قرب المضيق. يُنصح بسترة في المساء.'],
  'Projet géant près de Casablanca. Anticipez le trajet depuis la ville.': ['Mega venue near Casablanca. Plan your trip early from the city.', 'ملعب ضخم قرب الدار البيضاء. خطط لرحلتك باكراً من المدينة.'],
  'Le grand stade de la capitale.': ['The grand stadium of the capital.', 'الملعب الكبير للعاصمة.'],
  'Été très chaud : hydratez-vous avant d’entrer.': ['Very hot summer: hydrate before entering.', 'صيف حار جداً: احرص على شرب الماء قبل الدخول.'],
  'Stade d’Agadir, entouré de collines.': ['Agadir stadium, surrounded by hills.', 'ملعب أكادير المحاط بالتلال.'],

  // Waiting room & Hold timer
  'Identifiez-vous pour réserver': ['Sign in to book', 'سجّل الدخول للحجز'],
  'Vous avez quitté la file d’attente.': ['You left the waiting queue.', 'لقد غادرت قائمة الانتظار.'],
  'Vous êtes dans la file d’attente': ['You are in the waiting queue', 'أنت في قائمة الانتظار'],
  'Ne fermez pas cette page, votre tour arrive.': ['Do not close this page, your turn is coming up.', 'لا تغلق هذه الصفحة، دورك قادم.'],
  'Quitter la file': ['Leave queue', 'مغادرة القائمة'],
  'Temps restant pour payer': ['Time left to pay', 'الوقت المتبقي للدفع'],
  'Temps restant pour choisir vos places': ['Time left to choose your seats', 'الوقت المتبقي لاختيار مقاعدك'],

  // Live usage
  'Connexion en direct…': ['Connecting live…', 'جارٍ الاتصال المباشر…'],
  'En direct': ['Live', 'مباشر'],
  '{active} / {capacity} personnes en réservation': ['{active} / {capacity} people booking', '{active} / {capacity} أشخاص يحجزون'],
  '{free} place(s) libre(s) · {waiting} en attente': ['{free} spot(s) free · {waiting} waiting', '{free} أماكن شاغرة · {waiting} في الانتظار'],

  // Seats & Arena
  'Chargement du plan de salle…': ['Loading seating map…', 'جارٍ تحميل مخطط المقاعد…'],
  'Chargement du stade en 3D…': ['Loading 3D stadium…', 'جارٍ تحميل الملعب ثلاثي الأبعاد…'],
  'Grand Stade de Tanger en 3D': ['Grand Stade de Tanger in 3D', 'ملعب طنجة الكبير ثلاثي الأبعاد'],
  'Sélection de vos sièges': ['Select your seats', 'اختر مقاعدك'],
  'Plan de la salle': ['Seating map', 'مخطط القاعة'],
  'Tribune Nord': ['North Stand', 'المدرج الشمالي'],
  'Tribune Sud': ['South Stand', 'المدرج الجنوبي'],
  'SCÈNE': ['STAGE', 'المسرح'],
  'TERRAIN': ['PITCH', 'الملعب'],
  'Disponible': ['Available', 'متاح'],
  'Sélectionné': ['Selected', 'محدد'],
  'Occupé': ['Occupied', 'محجوز'],
  'Or': ['Gold', 'ذهبي'],
  'Argent': ['Silver', 'فضي'],
  'Normal': ['Standard', 'عادي'],
  'Place {n}': ['Seat {n}', 'مقعد {n}'],
  'Siège {label}': ['Seat {label}', 'مقعد {label}'],
  'seats_count_max': ['{count} seat(s), {max} max', '{count} مقعد/مقاعد، بحد أقصى {max}'],
  'Tribune basse : {price}': ['Lower tier: {price}', 'المدرج السفلي: {price}'],
  'Tribune haute : {price}': ['Upper tier: {price}', 'المدرج العلوي: {price}'],
  'Passer au paiement': ['Proceed to checkout', 'المتابعة للدفع'],

  // Identity
  'Vos informations': ['Your details', 'معلوماتك'],
  'Nom': ['Name', 'الاسم'],
  'E-mail': ['Email', 'البريد الإلكتروني'],

  // Checkout & Confirmation
  'Aucune commande en cours.': ['No active order.', 'لا يوجد طلب جارٍ.'],
  'Paiement': ['Checkout', 'الدفع'],
  'seats_count': ['{count} seat(s)', '{count} مقعد/مقاعد'],
  'Code promo (essayez MAROC10)': ['Promo code (try MAROC10)', 'رمز ترويجي (جرّب MAROC10)'],
  'Carte bancaire': ['Credit card', 'بطاقة بنكية'],
  'Apple Pay': ['Apple Pay', 'Apple Pay'],
  'Espèces en point de vente': ['Cash at point of sale', 'نقداً في نقطة البيع'],
  'Payer (simulation)': ['Pay (demo)', 'دفع (تجريبي)'],
  'Annuler la réservation': ['Cancel reservation', 'إلغاء الحجز'],
  'Votre tour a expiré. Retournez choisir vos places.': ['Your turn expired. Please select your seats again.', 'انتهى دورك. يرجى إعادة اختيار مقاعدك.'],
  'Aucune réservation récente.': ['No recent reservation.', 'لا يوجد حجز حديث.'],
  'Réservation confirmée !': ['Reservation confirmed!', 'تم تأكيد الحجز!'],
  'Voir mes réservations': ['View my reservations', 'عرض حجوزاتي'],

  // Account
  'Mes réservations': ['My reservations', 'حجوزاتي'],
  'Mon profil': ['My profile', 'ملفي الشخصي'],
  'Mes favoris': ['My favorites', 'مفضلاتي'],
  'Paramètres': ['Settings', 'الإعدادات'],
  'Annuler cette réservation et ses billets ?': ['Cancel this reservation and its tickets?', 'هل تريد إلغاء هذا الحجز وتذاكره؟'],
  'Aucune réservation.': ['No reservations yet.', 'لا توجد حجوزات.'],
  'Retirer de la revente': ['Remove from resale', 'إزالة من إعادة البيع'],
  'Revendre': ['Resell', 'إعادة البيع'],
  'Compte connecté': ['Signed-in account', 'الحساب المتصل'],
  'Se connecter': ['Sign in', 'تسجيل الدخول'],
  'Changer de compte': ['Switch account', 'تبديل الحساب'],
  'Enregistrer': ['Save', 'حفظ'],
  'Profil enregistré.': ['Profile saved.', 'تم حفظ الملف الشخصي.'],
  'Aucun favori pour le moment.': ['No favorites yet.', 'لا توجد مفضلات حالياً.'],
  'Me déconnecter et effacer mes données locales': ['Sign out and clear local data', 'تسجيل الخروج ومسح البيانات المحلية'],

  // Resale
  'Revente entre fans': ['Fan-to-fan resale', 'إعادة البيع بين الجماهير'],
  'Les billets mis en revente au prix d’achat.': ['Tickets resold at face value.', 'تذاكر معروضة لإعادة البيع بنفس سعر الشراء.'],
  'Aucun billet en revente.': ['No tickets listed for resale.', 'لا توجد تذاكر معروضة لإعادة البيع.'],
  'Mettre un billet en vente': ['List a ticket for sale', 'اعرض تذكرة للبيع'],
  'Acheter': ['Buy', 'شراء'],
  'Identifiez-vous pour acheter': ['Sign in to buy', 'سجّل الدخول للشراء'],

  // Digital Ticket Pass
  'Billet valide': ['Valid pass', 'تذكرة صالحة'],
  'Billet officiel': ['Official ticket', 'تذكرة رسمية'],
  'Billet ArenaPass': ['ArenaPass Ticket', 'تذكرة أرينا باس'],
  'Billet QR': ['QR Ticket', 'تذكرة QR'],
  'Ouvrir le billet': ['Open digital ticket', 'فتح التذكرة الرقمية'],
  'seat_label': ['Seat', 'المقعد'],
  'Titulaire': ['Holder', 'حامل التذكرة'],
  'Prix': ['Price', 'السعر'],
  'Commande': ['Order', 'الطلب'],
  'Code billet': ['Ticket code', 'رمز التذكرة'],
  'Présentez ce QR code à l’entrée avec une pièce d’identité.': ['Present this QR code at the gate with a valid ID.', 'قدّم رمز QR هذا عند المدخل مع بطاقة الهوية.'],
  'Partager': ['Share', 'مشاركة'],
  'Lien copié !': ['Link copied!', 'تم نسخ الرابط!'],
  'Imprimer / PDF': ['Print / PDF', 'طباعة / PDF'],

  // About & Footer
  'about_body': ['ArenaPass Morocco is a student ticketing project: football, basketball, and concerts. Displayed events use demo data.', 'أرينا باس المغرب هو مشروع طلابي لحجز التذاكر: كرة القدم وكرة السلة والحفلات. الفعاليات المعروضة هي بيانات تجريبية.'],
  'Contact': ['Contact', 'اتصل بنا'],
  'Siège': ['Head office', 'المقر'],
  'Réseaux sociaux': ['Social media', 'وسائل التواصل'],
  'Nos partenaires': ['Our partners', 'شركاؤنا'],
  'Tanger, Maroc': ['Tangier, Morocco', 'طنجة، المغرب'],
  'Téléphone, fax, numéro vert': ['Phone, fax, toll-free', 'الهاتف والفاكس والرقم الأخضر'],
  '© 2026 ArenaPass Maroc. Tous droits réservés.': ['© 2026 ArenaPass Morocco. All rights reserved.', '© 2026 أرينا باس المغرب. جميع الحقوق محفوظة.'],
}

// French defaults for keyed template strings
const frDefaults = {
  about_desc: 'Vivez {title} à {city}, au {venue}, dans une ambiance unique.',
  weather_summary: 'Minimum {min}°C, pluie {rain} mm',
  seats_count_max: '{count} place(s), {max} maximum',
  seats_count: '{count} place(s)',
  seat_label: 'Siège',
  about_body: 'ArenaPass Maroc est un projet étudiant de billetterie : football, basket et concerts. Les événements affichés sont des données de démonstration.',
}

export function t(w, vars) {
  const l = getPref('lang', 'fr')
  let s = l === 'fr' ? (frDefaults[w] || w) : (words[w]?.[l === 'en' ? 0 : 1] || frDefaults[w] || w)
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  }
  return s
}
