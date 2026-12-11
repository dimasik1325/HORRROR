# 3D-модели с Sketchfab для HORRROR

Игра работает **без** внешних моделей — дом, мебель и монстр построены кодом
(процедурные модели в `src/world.js`). Но если хочешь настоящие модели
с [Sketchfab](https://sketchfab.com/search?type=models), скачай их и положи
в папку `public/models/` — игра подхватит их автоматически и спрячет
процедурные аналоги.

## Как скачать модель со Sketchfab

1. Открой модель на Sketchfab (нужен бесплатный аккаунт).
2. Нажми **Download** → выбери **glTF (.glb)**.
3. Положи файл в `public/models/` с именем из таблицы ниже.
4. Пересобери игру (`npm run build` или `npm run dist:win`).

> ⚠️ Скачивай только модели с лицензией, разрешающей использование
> (CC0 / CC BY / Sketchfab License). Не перепродавай чужие модели.
> Указывай автора в титрах игры.

## Имена файлов (слоты)

| Файл в `public/models/` | Что заменяет |
|---|---|
| `doll.glb` | жуткая кукла в спальне |
| `sofa.glb` | диван в гостиной |
| `tv.glb` | телевизор со статикой |
| `bed.glb` | кровать в спальне |
| `chair.glb` | стул |
| `monster.glb` | монстр (лучше — высокий, тёмный, с анимацией ходьбы) |

## Готовые ссылки (проверено через Sketchfab API)

### Дом / атмосфера
- **Haunted House** — Raphael.Baget, CC Attribution, downloadable:
  https://sketchfab.com/3d-models/none-c363402560a14535912508b72f2f6535
- Поиск «haunted house»: https://sketchfab.com/search?type=models&q=haunted+house
- Поиск «abandoned house»: https://sketchfab.com/search?type=models&q=abandoned+house

### Монстр
- **Hand monster** — mizuko_aki (Fanny Ngo), downloadable:
  https://sketchfab.com/3d-models/none-4f709306703b4fb58db157dd8c3d8d55
- Поиск «creepy monster»: https://sketchfab.com/search?type=models&q=creepy+monster
- Поиск «scary doll»: https://sketchfab.com/search?type=models&q=scary+doll
- Поиск «ghost»: https://sketchfab.com/search?type=models&q=ghost

### Мебель
- Поиск «old sofa»: https://sketchfab.com/search?type=models&q=old+sofa
- Поиск «vintage tv»: https://sketchfab.com/search?type=models&q=vintage+tv
- Поиск «old bed»: https://sketchfab.com/search?type=models&q=old+bed
- Поиск «wooden chair»: https://sketchfab.com/search?type=models&q=wooden+chair
- Поиск «old rocking chair»: https://sketchfab.com/search?type=models&q=rocking+chair

## Советы

- Выбирай модели с **низким поликаунтом** (< 50k треугольников) — иначе игра будет тормозить.
- Модель монстра должна стоять «ногами» на земле (y=0) и смотреть в +Z.
- Масштаб модели автоматически подгоняется по высоте.
