# Guide de Déploiement en Production
**Projet : Adama Touré Mini Forage & Solutions Hydrauliques — Sénégal**

Ce document présente les options recommandées pour déployer l'application en environnement de production haute disponibilité.

---

## 1. Déploiement sur Vercel ou Netlify (Recommandé)

L'application étant architecturée comme un frontend moderne React 19 / Vite / Tailwind CSS, elle se déploie sans friction sur les plateformes CDN Edge.

### Déploiement sur Vercel :
1. Connectez votre compte GitHub sur [vercel.com](https://vercel.com).
2. Cliquez sur **"Import Project"** et sélectionnez le dépôt.
3. Configurez les paramètres :
   - **Framework Preset** : `Vite`
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
4. Ajoutez les variables d'environnement dans la section **Environment Variables** :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Cliquez sur **"Deploy"**.

---

## 2. Déploiement avec Serveur Node.js / Docker / Cloud Run

Pour un hébergement conteneurisé sur Google Cloud Run ou un VPS Linux (Ubuntu / Debian) :

### Exemple de `Dockerfile` :
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Configuration Nginx (`nginx.conf`) pour SPA :
```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

---

## 3. Configuration du Nom de Domaine Personnalisé

Pour configurer un nom de domaine sénégalais en `.sn` (par exemple `adamatoure-forage.sn` enregistré auprès du NIC Sénégal) :
1. Créez un enregistrement **CNAME** :
   - `www` vers `cname.vercel-dns.com` (ou l'adresse de votre hébergeur).
2. Créez un enregistrement **A** :
   - `@` pointant vers l'adresse IP fournie par votre fournisseur CDN.
3. Activez le certificat SSL/TLS Let's Encrypt automatique.
