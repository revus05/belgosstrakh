/**
 * Seed file — тестовые данные для Белгосстрах
 * Запуск: bun run db:seed
 *
 * Тестовые пользователи:
 *   ivan@test.by  / Test1234! / PIN: 1234
 *   maria@test.by / Test1234! / PIN: 1234
 *   alex@test.by  / Test1234! / PIN: 1234
 */

import { PrismaClient } from "@/lib/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function hash(value: string): Promise<string> {
  return bcrypt.hash(value, 12);
}

async function main() {
  console.log("🌱 Засеиваем базу данных...");

  const PASSWORD = await hash("Test1234!");
  const PIN = await hash("1234");

  // ─── Пользователи ─────────────────────────────────────────────────────────
  const ivan = await prisma.user.upsert({
    where: { email: "ivan@test.by" },
    update: {},
    create: {
      email: "ivan@test.by",
      password: PASSWORD,
      pin: PIN,
      pinSet: true,
      name: "Иван Петров",
      phone: "+375 (29) 111-11-11",
    },
  });

  const maria = await prisma.user.upsert({
    where: { email: "maria@test.by" },
    update: {},
    create: {
      email: "maria@test.by",
      password: PASSWORD,
      pin: PIN,
      pinSet: true,
      name: "Мария Сидорова",
      phone: "+375 (33) 222-22-22",
    },
  });

  const alex = await prisma.user.upsert({
    where: { email: "alex@test.by" },
    update: {},
    create: {
      email: "alex@test.by",
      password: PASSWORD,
      pin: PIN,
      pinSet: true,
      name: "Александр Ковалёв",
      phone: "+375 (44) 333-33-33",
    },
  });

  // ─── Полисы ────────────────────────────────────────────────────────────────
  const policies = [
    // Иван — 3 активных полиса
    {
      userId: ivan.id,
      number: "ОС-2026-000001",
      name: "ОСАГО",
      type: "OSAGO" as const,
      description: "Обязательное страхование гражданской ответственности",
      price: "285.50",
      startDate: new Date("2026-01-15"),
      endDate: new Date("2027-01-14"),
      status: "ACTIVE" as const,
    },
    {
      userId: ivan.id,
      number: "КА-2026-000002",
      name: "КАСКО",
      type: "KASKO" as const,
      description: "Добровольное страхование автомобиля Toyota Camry 2022",
      price: "1240.00",
      startDate: new Date("2026-02-01"),
      endDate: new Date("2027-01-31"),
      status: "ACTIVE" as const,
    },
    {
      userId: ivan.id,
      number: "ЖИ-2025-000003",
      name: "Страхование жизни",
      type: "LIFE" as const,
      description: "Накопительное страхование жизни",
      price: "450.00",
      startDate: new Date("2025-06-01"),
      endDate: new Date("2035-06-01"),
      status: "ACTIVE" as const,
    },
    // Мария — 1 истекающий (через 11 дней) + 1 активный
    {
      userId: maria.id,
      number: "ОС-2025-000004",
      name: "ОСАГО",
      type: "OSAGO" as const,
      description: "Обязательное страхование гражданской ответственности",
      price: "260.00",
      startDate: new Date("2025-05-01"),
      endDate: new Date("2026-04-30"), // истекает через ~11 дней от 2026-04-19
      status: "ACTIVE" as const,
    },
    {
      userId: maria.id,
      number: "МЕ-2026-000005",
      name: "Медицинское страхование",
      type: "MEDICAL" as const,
      description: "Добровольное медицинское страхование",
      price: "380.00",
      startDate: new Date("2026-01-01"),
      endDate: new Date("2027-03-15"),
      status: "ACTIVE" as const,
    },
    // Александр — активный + истёкший + активный + в ожидании
    {
      userId: alex.id,
      number: "ИМ-2026-000006",
      name: "Страхование имущества",
      type: "PROPERTY" as const,
      description: "Страхование квартиры по адресу Минск, ул. Тимирязева 65",
      price: "195.00",
      startDate: new Date("2026-03-01"),
      endDate: new Date("2027-02-28"),
      status: "ACTIVE" as const,
    },
    {
      userId: alex.id,
      number: "ОС-2024-000007",
      name: "ОСАГО",
      type: "OSAGO" as const,
      description: "Обязательное страхование гражданской ответственности (истёк)",
      price: "250.00",
      startDate: new Date("2024-01-15"),
      endDate: new Date("2025-01-14"),
      status: "EXPIRED" as const,
    },
    {
      userId: alex.id,
      number: "КА-2026-000008",
      name: "КАСКО",
      type: "KASKO" as const,
      description: "Добровольное страхование автомобиля Volkswagen Polo 2021",
      price: "980.00",
      startDate: new Date("2026-01-10"),
      endDate: new Date("2027-01-09"),
      status: "ACTIVE" as const,
    },
    {
      userId: alex.id,
      number: "НС-2026-000009",
      name: "Страхование от несчастных случаев",
      type: "ACCIDENT" as const,
      description: "Страхование от несчастных случаев и болезней",
      price: "120.00",
      startDate: new Date("2026-05-01"),
      endDate: new Date("2027-04-30"),
      status: "PENDING" as const,
    },
  ];

  for (const policy of policies) {
    await prisma.policy.upsert({
      where: { number: policy.number },
      update: {},
      create: policy,
    });
  }

  // ─── Отделения ─────────────────────────────────────────────────────────────
  const branches = [
    // Минск (6)
    {
      name: "Белгосстрах — Главный офис",
      address: "пр. Независимости, 67",
      city: "Минск",
      region: "Минская область",
      phone: "+375 (17) 228-40-47",
      email: "info@bgs.by",
      lat: 53.9162,
      lng: 27.6017,
      workHours: "Пн-Пт: 9:00–18:00",
      isMain: true,
    },
    {
      name: "Центральное отделение",
      address: "ул. Ленина, 36",
      city: "Минск",
      region: "Минская область",
      phone: "+375 (17) 327-21-83",
      lat: 53.9054,
      lng: 27.5614,
      workHours: "Пн-Пт: 9:00–18:00, Сб: 9:00–13:00",
      isMain: false,
    },
    {
      name: "Отделение Заводское",
      address: "ул. Жилуновича, 5",
      city: "Минск",
      region: "Минская область",
      phone: "+375 (17) 345-12-34",
      lat: 53.8703,
      lng: 27.6354,
      workHours: "Пн-Пт: 9:00–17:30",
      isMain: false,
    },
    {
      name: "Отделение Фрунзенское",
      address: "ул. Калинина, 34",
      city: "Минск",
      region: "Минская область",
      phone: "+375 (17) 278-56-78",
      lat: 53.9003,
      lng: 27.5471,
      workHours: "Пн-Пт: 9:00–18:00",
      isMain: false,
    },
    {
      name: "Отделение Московское",
      address: "ул. Притыцкого, 82",
      city: "Минск",
      region: "Минская область",
      phone: "+375 (17) 311-45-67",
      lat: 53.9145,
      lng: 27.4643,
      workHours: "Пн-Пт: 9:00–18:00, Сб: 9:00–13:00",
      isMain: false,
    },
    {
      name: "Отделение Советское",
      address: "ул. Куйбышева, 21",
      city: "Минск",
      region: "Минская область",
      phone: "+375 (17) 296-34-56",
      lat: 53.9395,
      lng: 27.5892,
      workHours: "Пн-Пт: 9:00–17:30",
      isMain: false,
    },
    // Брест (2)
    {
      name: "Брестское областное управление",
      address: "ул. Ленина, 15",
      city: "Брест",
      region: "Брестская область",
      phone: "+375 (162) 20-48-60",
      lat: 52.097,
      lng: 23.728,
      workHours: "Пн-Пт: 9:00–18:00",
      isMain: false,
    },
    {
      name: "Отделение Московское",
      address: "ул. Московская, 260",
      city: "Брест",
      region: "Брестская область",
      phone: "+375 (162) 55-12-34",
      lat: 52.0854,
      lng: 23.6854,
      workHours: "Пн-Пт: 9:00–17:30",
      isMain: false,
    },
    // Гродно (2)
    {
      name: "Гродненское областное управление",
      address: "ул. Ожешко, 5",
      city: "Гродно",
      region: "Гродненская область",
      phone: "+375 (152) 72-41-30",
      lat: 53.6798,
      lng: 23.8293,
      workHours: "Пн-Пт: 9:00–18:00",
      isMain: false,
    },
    {
      name: "Отделение Ленинское",
      address: "пр. Янки Купалы, 37",
      city: "Гродно",
      region: "Гродненская область",
      phone: "+375 (152) 43-56-78",
      lat: 53.6881,
      lng: 23.8404,
      workHours: "Пн-Пт: 9:00–17:30, Сб: 9:00–13:00",
      isMain: false,
    },
    // Витебск (2)
    {
      name: "Витебское областное управление",
      address: "ул. Кирова, 22",
      city: "Витебск",
      region: "Витебская область",
      phone: "+375 (212) 37-62-15",
      lat: 55.1842,
      lng: 30.2047,
      workHours: "Пн-Пт: 9:00–18:00",
      isMain: false,
    },
    {
      name: "Отделение Ленинское",
      address: "ул. Ленина, 18",
      city: "Витебск",
      region: "Витебская область",
      phone: "+375 (212) 61-23-45",
      lat: 55.1904,
      lng: 30.2097,
      workHours: "Пн-Пт: 9:00–17:30",
      isMain: false,
    },
    // Гомель (2)
    {
      name: "Гомельское областное управление",
      address: "пр. Ленина, 16",
      city: "Гомель",
      region: "Гомельская область",
      phone: "+375 (232) 54-23-76",
      lat: 52.4278,
      lng: 30.9975,
      workHours: "Пн-Пт: 9:00–18:00",
      isMain: false,
    },
    {
      name: "Отделение Центральное",
      address: "ул. Советская, 34",
      city: "Гомель",
      region: "Гомельская область",
      phone: "+375 (232) 77-45-67",
      lat: 52.4344,
      lng: 31.0024,
      workHours: "Пн-Пт: 9:00–17:30, Сб: 9:00–13:00",
      isMain: false,
    },
    // Могилёв (1)
    {
      name: "Могилёвское областное управление",
      address: "пр. Мира, 4",
      city: "Могилёв",
      region: "Могилёвская область",
      phone: "+375 (222) 32-96-43",
      lat: 53.9021,
      lng: 30.343,
      workHours: "Пн-Пт: 9:00–18:00",
      isMain: false,
    },
  ];

  await prisma.branch.deleteMany();
  await prisma.branch.createMany({ data: branches });

  console.log(`✅ Пользователи: 3`);
  console.log(`✅ Полисы: ${policies.length}`);
  console.log(`✅ Отделения: ${branches.length}`);
  console.log("\nДанные для входа:");
  console.log("  ivan@test.by  / Test1234! / PIN: 1234");
  console.log("  maria@test.by / Test1234! / PIN: 1234  (есть истекающий полис)");
  console.log("  alex@test.by  / Test1234! / PIN: 1234");
}

main()
  .catch((e) => {
    console.error("❌ Ошибка:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
