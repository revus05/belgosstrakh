import { Shield, Award, Users, Building2, Phone, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata = { title: "О нас — Белгосстрах" };

const stats = [
  { label: "Год основания", value: "1921", icon: Award },
  { label: "Отделений", value: "100+", icon: Building2 },
  { label: "Клиентов", value: "3 млн+", icon: Users },
];

export default function AboutPage() {
  return (
    <div className="p-4 pt-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow">
          <Shield className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold leading-tight">Белгосстрах</h1>
          <p className="text-xs text-muted-foreground">Государственная страховая компания</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="text-center">
            <CardContent className="p-3">
              <Icon className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold text-primary">{value}</p>
              <p className="text-[11px] text-muted-foreground leading-tight">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Description */}
      <div className="space-y-4 text-sm leading-relaxed">
        <section>
          <h2 className="font-semibold text-base mb-2">О компании</h2>
          <p className="text-muted-foreground">
            Белорусское республиканское унитарное страховое предприятие «Белгосстрах» —
            крупнейшая страховая организация Республики Беларусь. Компания основана в 1921 году
            и входит в число системообразующих предприятий страны.
          </p>
        </section>

        <Separator />

        <section>
          <h2 className="font-semibold text-base mb-2">Наши услуги</h2>
          <ul className="space-y-1.5 text-muted-foreground">
            {[
              "Обязательное страхование гражданской ответственности (ОСАГО)",
              "Добровольное страхование автомобиля (КАСКО)",
              "Страхование жизни и здоровья",
              "Медицинское страхование",
              "Страхование имущества граждан",
              "Страхование путешественников",
              "Страхование от несчастных случаев",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <Separator />

        <section>
          <h2 className="font-semibold text-base mb-2">Лицензия и регулирование</h2>
          <p className="text-muted-foreground">
            Деятельность осуществляется на основании специального разрешения (лицензии),
            выданного Министерством финансов Республики Беларусь. Белгосстрах является
            членом Белорусского бюро по транспортному страхованию.
          </p>
        </section>

        <Separator />

        <section>
          <h2 className="font-semibold text-base mb-2">Контакты</h2>
          <div className="space-y-2.5">
            <a
              href="tel:+375172890000"
              className="flex items-center gap-2.5 text-primary hover:underline"
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>+375 (17) 289-00-00 (справочная)</span>
            </a>
            <a
              href="https://bgs.by"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-primary hover:underline"
            >
              <Globe className="h-4 w-4 shrink-0" />
              <span>bgs.by</span>
            </a>
            <p className="flex items-start gap-2.5 text-muted-foreground">
              <Building2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>220036, г. Минск, пр. Независимости, 67</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
