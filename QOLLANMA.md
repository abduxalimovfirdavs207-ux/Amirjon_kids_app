# Joylash qo'llanmasi

## 1. GitHub
1. github.com → yuqorida "+" → New repository. Nomi: amirjon-dokon → Create repository.
2. "uploading an existing file" havolasini bosing.
3. ZIP'ni kompyuterda oching. Ichidagi hamma narsani (api papkasi bilan) sahifaga sudrab tashlang.
4. Commit changes.

## 2. Vercel
1. vercel.com → Add New → Project → amirjon-dokon → Import → Deploy.

## 3. Ma'lumotlar bazasi
1. Loyiha ichida Storage → Create Database → Upstash (Redis) → bepul tarif → Create.
2. Uni amirjon-dokon loyihasiga ulang (Connect). Prefiks so'ralsa, KV bo'lsin.

## 4. Kalitlar
1. Settings → Environment Variables.
2. BOT_TOKEN = BotFather bergan token. Save.
3. ADMIN_ID = userinfobot bergan raqam. Save.
4. Deployments → eng yuqoridagisi yonida "..." → Redeploy.

## 5. Botga ulash
1. Loyiha sahifasidagi Domains ostidagi manzilni nusxalang (https://....vercel.app).
2. @BotFather → /setmenubutton → botingizni tanlang → manzilni yuboring → tugma nomi: Do'kon.
3. O'z botingizni ochib Start bosing (buyurtmalar shu yerga keladi).
4. Pastdagi "Do'kon" tugmasini bosing. "Boshqaruv" bo'limida mahsulot qo'shing.

Eslatma: haqiqiy savdodan oldin Vercel Pro tarifiga o'ting (bepul tarif notijorat uchun).
