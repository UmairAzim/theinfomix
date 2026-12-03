import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = process.env.CMS_TEST_PASSWORD;
  if (!password) {
    throw new Error('Set CMS_TEST_PASSWORD in .env before running seed.');
  }
  const passwordHash = await bcrypt.hash(password, 12);

  // 1. Seed default locale
  await prisma.locale.upsert({
    where: { code: 'en' },
    update: {},
    create: { code: 'en', name: 'English', isDefault: true },
  });

  // 2. Seed initial categories
  const categories = [
    { slug: 'global-news', name: 'Global News', sortOrder: 1 },
    { slug: 'travel', name: 'Travel', sortOrder: 2 },
    { slug: 'country-guides', name: 'Country Guides', sortOrder: 3 },
    { slug: 'technology-ai', name: 'Technology & AI Trends', sortOrder: 4 },
    { slug: 'business', name: 'Business', sortOrder: 5 },
    { slug: 'lifestyle', name: 'Lifestyle', sortOrder: 6 },
  ];

  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { sortOrder: cat.sortOrder },
      create: { slug: cat.slug, sortOrder: cat.sortOrder },
    });
    await prisma.categoryTranslation.upsert({
      where: { categoryId_localeCode: { categoryId: record.id, localeCode: 'en' } },
      update: { name: cat.name },
      create: { categoryId: record.id, localeCode: 'en', name: cat.name },
    });
  }

  // 3. Seed starter country profiles. Editors can update every field in CMS.
  const countries = [
    { iso2: 'PK', iso3: 'PAK', slug: 'pakistan', name: 'Pakistan', region: 'South Asia', facts: { capital: 'Islamabad', currency: 'Pakistani rupee (PKR)', languages: 'Urdu and English', timeZones: 'Pakistan Standard Time (UTC+5)', climate: 'Varies by region and elevation', economy: 'Diversified emerging economy', costOfLiving: 'Varies by city and lifestyle', tourism: 'Mountains, heritage, cities and coastal areas', visas: 'Check the official government visa portal before travel', education: 'Public and private institutions', healthcare: 'Public and private providers', safety: 'Review official travel advice before travel', majorCities: 'Karachi, Lahore, Islamabad, Peshawar, Quetta', employment: 'Opportunities vary by sector and location' }, sourceUrl: 'https://www.pakistan.gov.pk/', disclaimer: 'Information is an editorial overview. Confirm visas, costs, regulations and safety advice with official sources before making decisions.' },
    { iso2: 'AE', iso3: 'ARE', slug: 'united-arab-emirates', name: 'United Arab Emirates', region: 'Middle East', facts: { capital: 'Abu Dhabi', currency: 'UAE dirham (AED)', languages: 'Arabic; English widely used', timeZones: 'Gulf Standard Time (UTC+4)', climate: 'Arid and hot for much of the year', economy: 'Diversified economy with trade, tourism and services', costOfLiving: 'Varies significantly by emirate and neighbourhood', tourism: 'Cities, beaches, culture and desert experiences', visas: 'Check official immigration guidance before travel', education: 'International and local education options', healthcare: 'Public and private providers', safety: 'Review official travel advice before travel', majorCities: 'Dubai, Abu Dhabi, Sharjah, Ajman', employment: 'International business and service sectors' }, sourceUrl: 'https://u.ae/', disclaimer: 'Information is an editorial overview. Confirm visas, costs, regulations and safety advice with official sources before making decisions.' },
    { iso2: 'GB', iso3: 'GBR', slug: 'united-kingdom', name: 'United Kingdom', region: 'Europe', facts: { capital: 'London', currency: 'Pound sterling (GBP)', languages: 'English', timeZones: 'GMT/BST', climate: 'Temperate maritime', economy: 'Advanced services-led economy', costOfLiving: 'Varies substantially by region', tourism: 'Historic cities, countryside and cultural attractions', visas: 'Check official UK government guidance before travel', education: 'Schools, colleges and universities', healthcare: 'National and private services', safety: 'Review official travel advice before travel', majorCities: 'London, Birmingham, Manchester, Glasgow, Liverpool', employment: 'Broad professional, technology, services and creative sectors' }, sourceUrl: 'https://www.gov.uk/', disclaimer: 'Information is an editorial overview. Confirm visas, costs, regulations and safety advice with official sources before making decisions.' },
  ];
  for (const country of countries) {
    const record = await prisma.country.upsert({ where: { iso2: country.iso2 }, update: { iso3: country.iso3, slug: country.slug, region: country.region }, create: { iso2: country.iso2, iso3: country.iso3, slug: country.slug, region: country.region } });
    await prisma.countryProfile.upsert({ where: { countryId_localeCode: { countryId: record.id, localeCode: 'en' } }, update: { name: country.name, facts: country.facts, sourceUrl: country.sourceUrl, verifiedAt: new Date(), disclaimer: country.disclaimer }, create: { countryId: record.id, localeCode: 'en', name: country.name, facts: country.facts, sourceUrl: country.sourceUrl, verifiedAt: new Date(), disclaimer: country.disclaimer } });
  }

  // 4. Seed all 8 CMS roles
  const roles = [
    { key: 'SUPER_ADMIN', name: 'Super Admin' },
    { key: 'ADMINISTRATOR', name: 'Administrator' },
    { key: 'EDITOR_IN_CHIEF', name: 'Editor in Chief' },
    { key: 'EDITOR', name: 'Editor' },
    { key: 'JOURNALIST', name: 'Journalist' },
    { key: 'AUTHOR', name: 'Author' },
    { key: 'SEO_MANAGER', name: 'SEO Manager' },
    { key: 'CONTRIBUTOR', name: 'Contributor' },
  ];

  const roleMap = {};
  for (const r of roles) {
    const record = await prisma.role.upsert({
      where: { key: r.key },
      update: { name: r.name },
      create: { key: r.key, name: r.name },
    });
    roleMap[r.key] = record.id;
  }

  // 4. Seed the 3 safe test accounts
  const testUsers = [
    {
      email: 'cms-superadmin-test@theinfomix.com',
      displayName: 'CMS Super Admin Test',
      roleKey: 'SUPER_ADMIN',
      slug: 'cms-superadmin-test',
    },
    {
      email: 'cms-author-test@theinfomix.com',
      displayName: 'CMS Author Test',
      roleKey: 'AUTHOR',
      slug: 'cms-author-test',
    },
    {
      email: 'cms-editor-test@theinfomix.com',
      displayName: 'CMS Editor Test',
      roleKey: 'EDITOR',
      slug: 'cms-editor-test',
    },
  ];

  for (const u of testUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { status: 'ACTIVE', passwordHash },
      create: {
        email: u.email,
        displayName: u.displayName,
        passwordHash,
        status: 'ACTIVE',
      },
    });

    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: roleMap[u.roleKey] } },
      update: {},
      create: { userId: user.id, roleId: roleMap[u.roleKey] },
    });

    await prisma.authorProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        slug: u.slug,
        bio: `Editorial profile for ${u.displayName}`,
      },
    });
  }

  console.log('Seed complete: 8 roles, 6 categories, and 3 test accounts created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
