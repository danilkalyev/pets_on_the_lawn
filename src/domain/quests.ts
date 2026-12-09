import type { Catalog, GameState, NpcId, QuestId } from "./model";
import { fruits } from "./orchard";
function complete(state: GameState, catalog: Catalog, id: QuestId): void {
  // Предметы и награда меняются в одном состоянии; повторная сдача ничего не выдаёт.
  if (state.quests[id] !== "active") return;
  state.quests[id] = "completed";
  state.caps += catalog.quests.find((quest) => quest.id === id)!.reward;
}
export function talk(state: GameState, catalog: Catalog, id: NpcId, visit = 0): string {
  const npc = catalog.npcs.find((npc) => npc.id === id)!;
  if (id === "bee") {
    if (state.quests.fish === "active" && state.inventory.fish === 0) {
      state.inventory.fish = 1;
      return "Пчела-Лев: «Бырдыч наконец вспомнил про рыбу? А я уже начал считать её соседом. Держи, отнеси ему — он ждёт у пруда».";
    }
    if (state.quests.mandarins === "available") {
      state.quests.mandarins = "active";
      return "Пчела-Лев: «Хочу угостить друзей мандаринами, но с моими лапками корзину не унести. Поможешь? Собери в саду три плода — они созревают осенью и зимой. За помощь отдам пять крышек».";
    }
    if (state.quests.mandarins === "active") {
      if (state.inventory.mandarin < 3)
        return `Пчела-Лев: «У нас уже ${state.inventory.mandarin} из трёх мандаринов. Осталось ещё немного! Если плодов не видно, переключи сезон на осень или зиму».`;
      state.inventory.mandarin = 0;
      complete(state, catalog, "mandarins");
      return "Пчела-Лев: «Вот это урожай! Теперь каждому достанется по мандарину. А тебе — пять крышек и моя самая искренняя пчелиная благодарность».";
    }
  }
  if (id === "byrdych") {
    if (state.quests.mail === "available") {
      state.quests.mail = "active";
      state.inventory.parcel = 1;
      return "Бырдыч: «Хочу отправить Пчеле-Льву посылку, но почтовый ящик почему-то не подплывает к пруду. Возьмёшь её? Выбери Пчелу-Льва в ящике на поляне. За помощь — четыре крышки».";
    }
    if (state.quests.mail === "active")
      return "Бырдыч: «Посылка всё ещё у тебя? Опусти её в почтовый ящик и выбери получателем Пчелу-Льва. Ему будет приятно — он ведь тоже считает меня другом».";
    if (state.quests.fish === "available") {
      state.quests.fish = "active";
      return "Бырдыч: «Я попросил Пчелу-Льва присмотреть за моей рыбой. Теперь он присматривает так хорошо, что не отдаёт без напоминания. Заберёшь её у него? За хлопоты дам три крышки».";
    }
    if (state.quests.fish === "active") {
      if (!state.inventory.fish)
        return "Бырдыч: «Пчела-Лев всё ещё хранит мою рыбу. Поговори с ним и принеси её мне, пожалуйста. Я пока потренирую терпение».";
      state.inventory.fish = 0;
      complete(state, catalog, "fish");
      return "Бырдыч: «Вот и моя рыба! А я уже привык думать о ней в прошедшем времени. Спасибо тебе — держи три крышки».";
    }
  }
  const lines = [npc.dialogue, ...(npc.dialogues ?? [])];
  return `${npc.name}: «${lines[visit % lines.length]}»`;
}
export function pickFruit(state: GameState, index: number): string {
  if (state.place !== "garden" || state.quests.mandarins !== "active")
    return "Сейчас мандарины не нужны.";
  if (state.season !== "autumn" && state.season !== "winter")
    return "Мандарины созревают осенью и зимой. Смените время года.";
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= fruits.length ||
    state.picked.includes(index)
  )
    return "Этот уже собран.";
  if (state.inventory.mandarin >= 3) return "Трёх хватит.";
  state.picked.push(index);
  state.inventory.mandarin++;
  return `${state.inventory.mandarin} из 3.`;
}
export function sendMail(
  state: GameState,
  catalog: Catalog,
  recipient: NpcId,
): string {
  if (state.quests.mail !== "active" || state.inventory.parcel !== 1)
    return "Отправлять нечего.";
  if (recipient !== "bee") return "Не тот адресат. Посылка осталась у тебя.";
  state.inventory.parcel = 0;
  complete(state, catalog, "mail");
  return "Отправлено. В награду — четыре крышки.";
}
export function questProgress(state: GameState, id: QuestId): string {
  if (state.quests[id] === "completed") return "Выполнено";
  if (state.quests[id] === "available") return "Ещё не взято";
  if (id === "mandarins")
    return state.inventory.mandarin < 3
      ? `Сад: ${state.inventory.mandarin} из 3 мандаринов`
      : "Вернуться к Пчеле-Льву";
  if (id === "mail") return "Отправить посылку Пчеле-Льву через ящик";
  return state.inventory.fish
    ? "Вернуть рыбу Бырдычу"
    : "Забрать рыбу у Пчелы-Льва";
}
