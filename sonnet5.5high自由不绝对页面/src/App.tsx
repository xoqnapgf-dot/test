import { useState } from "react";
import { chapters } from "./lib/essay";
import { useScale, useScrollEngine, useTheme } from "./lib/hooks";
import FreedomField from "./components/FreedomField";
import Header, { Rail } from "./components/Header";
import Hero from "./components/Hero";
import Finale from "./components/Finale";
import { Chapter, Plate, Prose } from "./components/Prose";
import Venn from "./components/diagrams/Venn";
import RunTrack from "./components/diagrams/RunTrack";
import DoubleGate from "./components/diagrams/DoubleGate";
import Layers from "./components/diagrams/Layers";
import ChainSteps from "./components/diagrams/ChainSteps";
import Fork from "./components/diagrams/Fork";
import Dissolve from "./components/diagrams/Dissolve";
import Fault from "./components/diagrams/Fault";
import VerbSwap from "./components/diagrams/VerbSwap";

const [prelude, origin, post, history, order, restore] = chapters;

export default function App() {
  const { theme, toggle } = useTheme();
  const { scale, setScale } = useScale();
  const [active, setActive] = useState("top");
  useScrollEngine(setActive);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <FreedomField />
      <Header active={active} theme={theme} onToggleTheme={toggle} scale={scale} setScale={setScale} />
      <Rail active={active} scale={scale} />

      <main className="relative">
        <Hero />

        {/* 序 */}
        <Chapter meta={prelude} c="0,0">
          <Prose paras={prelude.paras} quoteFirst ledeIndex={1} />
        </Chapter>

        {/* 壹 · 原初 */}
        <Chapter meta={origin} c="0,0.12">
          <Prose
            paras={origin.paras}
            inserts={{
              0: (
                <Plate
                  src="primeval.jpg"
                  no="壹"
                  alt="版画：原始人群立于旷野，远处有猛犸象与野牛，一轮放射状的太阳高悬"
                  caption="在这段岁月里，个体的行为不受任何抽象规则的约束，其自由的边界完全等同于自身物理能力的边界。"
                  gx="72%"
                  gy="22%"
                />
              ),
              2: <Venn />,
              4: <RunTrack />,
            }}
          />
        </Chapter>

        {/* 贰 · 后自由时代 */}
        <Chapter meta={post} c="0.2,0.8">
          <Prose
            paras={post.paras}
            inserts={{
              0: (
                <Plate
                  src="order.jpg"
                  no="贰"
                  alt="版画：巨大的铁栏栅横在石柱法院之前，一个渺小的人影站在前方，两侧是天平与警棍"
                  caption="法律、道德和伦理观念，本质上并非物理世界天然存在的实体。"
                  gx="50%"
                  gy="20%"
                />
              ),
              3: <DoubleGate />,
              4: <Layers />,
            }}
          />
        </Chapter>

        {/* 叁 · 交出自由 */}
        <Chapter meta={history} c="0.85,1">
          <Prose
            paras={history.paras}
            inserts={{
              0: (
                <Plate
                  src="chains.jpg"
                  no="叁"
                  alt="版画：一个蜷坐的人被层层锁链缠绕，锁链向右侧逐级变粗、延伸"
                  caption="人类的文明史实际上就是一部个体不断交出自由、不断失去自由的历史。"
                  gx="30%"
                  gy="60%"
                />
              ),
              2: <ChainSteps />,
            }}
          />
        </Chapter>

        {/* 肆 · 秩序之问 */}
        <Chapter meta={order} c="1,1">
          <Prose
            paras={order.paras}
            inserts={{
              0: <Fork />,
              1: <Dissolve />,
              2: (
                <Plate
                  src="fork.jpg"
                  no="肆"
                  alt="版画：旅人立于岔路口，左侧是荆棘与猛兽的荒野，右侧是正在崩裂的天平迷宫"
                  caption="一个社会如果想要维持最低限度的秩序，在逻辑与实操上面临着极大的挑战。"
                  gx="30%"
                  gy="40%"
                />
              ),
              3: <Fault />,
            }}
          />
        </Chapter>

        {/* 伍 · 恢复 */}
        <Chapter meta={restore} c="1,1" broken="0,1">
          <Prose
            paras={restore.paras}
            quoteFirst
            inserts={{
              1: (
                <Plate
                  src="restore.jpg"
                  no="伍"
                  alt="版画：铁笼的栏杆被撕裂，一群飞鸟冲出，朝着升起的太阳飞去，断裂的锁链坠落"
                  caption="一步一步恢复我们原本拥有的绝对自由。"
                  gx="85%"
                  gy="68%"
                />
              ),
              2: <VerbSwap />,
            }}
          />
        </Chapter>

        <Finale />
      </main>
    </>
  );
}
