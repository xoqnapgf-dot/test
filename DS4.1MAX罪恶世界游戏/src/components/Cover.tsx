import { useState } from "react";
import {
  ArrowRight,
  Archive,
  BookOpen,
  CloudRain,
  FileText,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CASE_META } from "../data/caseData";
import { scenesById } from "../data/scenes";
import { useGame } from "../state/GameContext";
import { cn } from "../utils/cn";
import { GuideModal, Modal, Stamp } from "./ui";

export function Cover({
  onOpenArchive,
  onOpenNotebook,
}: {
  onOpenArchive: () => void;
  onOpenNotebook: () => void;
}) {
  const { save, start, reset, toggleSound } = useGame();
  const [guideOpen, setGuideOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const scene = scenesById(save.currentScene);
  const returning = save.started;
  const evidenceCount = save.evidence.length;

  return (
    <div className="cover-screen">
      <div
        className="cover-bg"
        style={{ backgroundImage: "url(images/cover-desk.jpg)" }}
        aria-hidden="true"
      />
      <div className="cover-shade" aria-hidden="true" />
      <div className="cover-rain" aria-hidden="true" />

      <header className="cover-header">
        <div className="brand">
          <div className="brand-seal">渡</div>
          <div className="brand-text">
            <b>渡州档案</b>
            <span>DUZHOU MUNICIPAL ARCHIVE · 2026</span>
          </div>
        </div>
        <div className="cover-header-actions">
          <span className="cover-utility">
            <ShieldCheck size={13} />
            自动存档 · 仅本机
          </span>
          <span className="cover-utility" aria-label="天气">
            <CloudRain size={13} />
            雨 19℃
          </span>
          <button
            type="button"
            className={cn("icon-button", save.soundOn && "active")}
            onClick={toggleSound}
            aria-label={save.soundOn ? "关闭环境音" : "打开环境音"}
            title="环境音（雨声氛围）"
          >
            {save.soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => setGuideOpen(true)}
            aria-label="审阅须知"
            title="审阅须知"
          >
            <BookOpen size={15} />
          </button>
        </div>
      </header>

      <main className="cover-grid">
        <section className="cover-left">
          <div className="cover-kicker">
            {CASE_META.series} · CASE FILE 001
          </div>
          <div className="cover-title-block">
            <h1 className="cover-title">
              第八瓶水
              <span className="accent">一桩十三岁的案子</span>
            </h1>
            <div className="cover-title-side">
              渡州 · 二〇一六 — 二〇二六
            </div>
          </div>
          <div className="cover-rule" />
          <p className="cover-lead">
            十年后的雨夜，法医实习生<b>洪亦贤</b>收到一块以死者名义寄来的橡皮。
            蓝色圆珠笔画着一只鸭子，草帽是完整的。
            <br />
            <br />
            二〇一六年五月十三日，蕴德中学操场边的售货机在十九秒里吐出
            <b>八瓶水</b>。三个同学死了，一个十三岁的班长跪在香樟树底下救人。
            所有人都在往前抢，只有他往后退了一步。
          </p>
          <p className="cover-quote">
            <span>“</span>
            时间从来没有摆平过任何东西。它只是把东西埋起来。
          </p>
          <div className="cover-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                start();
                onOpenArchive();
              }}
            >
              {returning ? "继续审阅" : "打开卷宗"}
              <ArrowRight size={15} className="btn-arrow" />
            </button>
            {returning ? (
              <button
                type="button"
                className="btn btn-cover-ghost"
                onClick={() => {
                  onOpenNotebook();
                }}
              >
                <FileText size={14} />
                查看手记 · {evidenceCount} 件物证
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-cover-ghost"
                onClick={() => setGuideOpen(true)}
              >
                <BookOpen size={14} />
                审阅须知
              </button>
            )}
          </div>
          {returning ? (
            <div className="cover-hint">
              <Archive size={11} />
              上次停在第{scene?.numeral === "〇" ? "" : scene?.numeral}段
              {scene ? `「${scene.title}」` : ""} · 自动接续
              <button
                type="button"
                className="text-button"
                style={{ marginLeft: 6, color: "rgba(238,228,210,.45)", borderColor: "rgba(238,228,210,.18)" }}
                onClick={() => setResetOpen(true)}
              >
                <RotateCcw size={9} style={{ display: "inline", marginRight: 3 }} />
                重新开始
              </button>
            </div>
          ) : (
            <div className="cover-hint">
              <Archive size={11} />
              八段卷宗 · 五张推演卡 · 一次自由结案 · 自动存档
            </div>
          )}
          <div className="cover-tags">
            <span className="tag">卷宗叙事</span>
            <span className="tag">本格推理</span>
            <span className="tag">社会派</span>
            <span className="tag">多线索</span>
            <span className="tag">2.5D 沙盒</span>
          </div>
        </section>

        <aside className="dossier-cover" aria-label="卷宗封面">
          <span className="cover-number">001</span>
          <div className="cover-photo-wrap">
            <span className="cover-photo-tape" aria-hidden="true" />
            <span className="cover-photo-tape two" aria-hidden="true" />
            <img
              className="cover-photo"
              src="images/school-yard.jpg"
              alt="雨中的蕴德中学操场与售货机"
            />
            <figcaption>
              <span>EXHIBIT A / 操场东北角</span>
              <span>2016.05.13</span>
            </figcaption>
          </div>
          <div className="cover-label">
            <div className="cover-label-top">
              <div>
                <span className="mono">DUZHOU · CRIMINAL ARCHIVE</span>
                <h3>
                  卷宗正本
                  <small>卷一</small>
                </h3>
              </div>
              <Stamp sub="INTERNAL">密</Stamp>
            </div>
            <div className="cover-fields">
              <div className="cover-field">
                <label>档案编号</label>
                <b>渡公刑字 0513</b>
              </div>
              <div className="cover-field">
                <label>发案时间</label>
                <b>2016.05.13 / 14:23</b>
              </div>
              <div className="cover-field">
                <label>案件性质</label>
                <b>投毒 · 未成年人</b>
              </div>
              <div className="cover-field">
                <label>审阅状态</label>
                <b>{save.verdict.caseClosed ? "已结案" : returning ? "审阅中" : "待开启"}</b>
              </div>
            </div>
            <div className="cover-stamp">
              <Stamp sub="NO UNAUTHORISED COPY">
                内部审阅
              </Stamp>
            </div>
          </div>
          <div className="cover-dossier-note">
            {CASE_META.archiveNo} · INTERNAL USE ONLY · 外带必究
          </div>
        </aside>
      </main>

      <div className="cover-weather" aria-hidden="true">
        渡州 · 雨 · 能见度 2.4km
        <i />
        WED 13 MAY 2026
      </div>

      <footer className="cover-footer">
        <span>改编自小说《罪恶世界 · 第八瓶水》· 人物与事件均为虚构</span>
        <span>DESKTOP / MOBILE · LOCAL SAVE · NO 404</span>
      </footer>

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <Modal open={resetOpen} onClose={() => setResetOpen(false)} labelledBy="reset-title">
        <div className="modal-header">
          <div className="modal-eyebrow">清除存档 · RESET ARCHIVE</div>
          <h2 className="modal-title" id="reset-title">
            要重新翻开这本卷宗吗？
          </h2>
          <p className="modal-subtitle">
            已收集的物证、推演结果与手记都会清空。这是本机存档，不可恢复。
          </p>
        </div>
        <div className="modal-body">
          <div className="confirm-danger">
            <b>请确认：</b>你将回到二〇二六年五月十三日的雨夜，像从未收到过那块橡皮。
            重新审阅会让你再次遇见那八瓶水，以及所有没有被说出口的事。
          </div>
          <div className="confirm-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setResetOpen(false)}
            >
              取消
            </button>
            <button
              type="button"
              className="btn btn-red btn-sm"
              onClick={() => {
                reset();
                setResetOpen(false);
              }}
            >
              清除并重新开始
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
