export const metadata = { title: "About Us" };

const points = [
  ["For customers", "Compare packages, see every dish and book in one place."],
  ["For caterers", "Manage packages, requests, events and payments from one dashboard."],
  ["Fair payment", "Prices are fixed per person, and you pay after the event is completed."],
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <h1 className="text-3xl font-semibold text-primary">About CaterPro</h1>
      <p className="text-lg">CaterPro connects people planning an event with professional catering businesses.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {points.map(([title, text]) => (
          <section key={title} className="rounded-xl border bg-card p-4">
            <h2 className="text-xl">{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}