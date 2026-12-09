import { MenuItemCard } from "@/components/menu/menu-item-card";

type Props = {
  category: {
    id: string;
    name: string;
    items: Array<{
      id: string;
      name: string;
      description: string | null;
      imageUrl: string | null;
      isAvailable: boolean;
      variants: Array<{
        id: string;
        name: string;
        sizeMl: number;
        price: number;
      }>;
    }>;
  };
  toppings: Array<{
    id: string;
    name: string;
    price: number;
  }>;
};

export function CategorySection({ category, toppings }: Props) {
  return (
    <section id={category.id} className="scroll-mt-40 space-y-4">
      <div className="flex items-end justify-between gap-4 px-1">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-orange-600 [html[data-theme='christmas']_&]:text-amber-400 [html[data-theme='tet']_&]:text-amber-400">
            Danh mục
          </p>
          <h2 className="mt-1 text-2xl font-bold text-stone-950 sm:text-3xl [html[data-theme='christmas']_&]:text-amber-200 [html[data-theme='tet']_&]:text-amber-300">
            {category.name}
          </h2>
        </div>
        <p className="text-sm text-stone-500 [html[data-theme='christmas']_&]:text-stone-400 [html[data-theme='tet']_&]:text-amber-200/60">
          {category.items.length} món
        </p>
      </div>
      <div className="overflow-hidden rounded-[1.9rem] bg-white px-4 shadow-[0_16px_35px_-26px_rgba(28,25,23,0.25)] transition [html[data-theme='christmas']_&]:bg-[#0c2419] [html[data-theme='tet']_&]:bg-[#200409] sm:space-y-3 sm:bg-transparent sm:px-0 sm:shadow-none">
        {category.items.map((item) => (
          <MenuItemCard key={item.id} item={item} toppings={toppings} />
        ))}
      </div>
    </section>
  );
}
