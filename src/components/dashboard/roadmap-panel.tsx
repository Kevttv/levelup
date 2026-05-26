const roadmapItems = [
  {
    id: "01",
    text: "Backend proxy Next.js - Steam API sin CORS",
    done: true,
  },
  {
    id: "02",
    text: "Dashboard con datos reales del perfil",
    done: true,
  },
  {
    id: "03",
    text: "Pagina de detalle por juego + logros",
    done: false,
  },
  {
    id: "04",
    text: "Modo publico - buscar cualquier Steam ID",
    done: false,
  },
  {
    id: "05",
    text: "Vanity URL - levelup.vercel.app/kevttv",
    done: false,
  },
];

export function RoadmapPanel(): React.JSX.Element {
  return (
    <section className="roadmap reveal delay-3">
      <h2 className="rm-title">{"// BUILD ROADMAP"}</h2>
      {roadmapItems.map((item) => (
        <div className="rm-row" key={item.id}>
          <span className="rm-n">{item.id}</span>
          <p className={`rm-t ${item.done ? "done" : ""}`}>{item.text}</p>
        </div>
      ))}
    </section>
  );
}
