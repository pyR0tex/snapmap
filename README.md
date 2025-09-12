# Snapmap Project - MSCS2101

This is the Sofia University MSCS2101 course "Snapmap" project developed by 

@Lreya
@maymememaung
@pyR0tex

### Apps and Packages

- `web`: a [Next.js](https://nextjs.org/) app


### Develop

To develop all apps and packages, run the following command:

```
# while in the root directory,

# install npm packages
npm i

# Copy the .env.local.example to .env.local file
cp .env.local.example .env.local

# Fill in the .env values.
# Additional database set up in Supabase is required.

#run the dev app
npm run dev

```

### Deployment

The Snapmap project is deployed using [Coolify](https://coolify.io/) hosted on [Hetzner](https://www.hetzner.com/) VPS.

Visit the project Coolify dashboard using this [link](https://coolify.lreyaslab.com/)

Backend powered by [Supabase](https://supabase.com/) + PostGIS extension
