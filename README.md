# Duelist-Oro · Path of Exile 2

**[Відкрити сайт на GitHub Pages](https://werfixes.github.io/Duelist-Oro/site/)** · [Профіль](https://werfixes.github.io/Duelist-Oro/site/#/profile) · [Дерево](https://werfixes.github.io/Duelist-Oro/site/#/passive-tree)

Сайт працює без запуску сервера на ПК. Прогрес залежить від браузера й адреси сайту. Локальний профіль не переноситься автоматично.

## Локальний сайт

Почни з [профілю персонажа](http://127.0.0.1:8765/#/profile). Вибери акт, рівень, фактичні нагороди та фазу. У базі введи лише значення без бонусів дерева, сходження й спорядження. У розділах профілю збережи свій вибір, потім передай обраний сценарій із калькулятора шкоди до виживання. Дані зберігаються в цьому браузері на цій адресі. Гра їх автоматично не отримує.

[Дерево талантів](http://127.0.0.1:8765/#/passive-tree) відкривається у браузері після запуску сервера. Обери акт, вибери номер і познач, до якого кроку пройдено маршрут. Прогрес залишається у браузері на цій адресі. Перевірити взяті вузли можна у вкладці «Взяті». Файл для гри завантажується окремо. Перегляд не змінює персонажа.

Відкрий [Start-Site.cmd](Start-Site.cmd) подвійним клацанням. Адреса для цього ПК — [127.0.0.1:8765](http://127.0.0.1:8765/). Для запуску потрібен Python 3.10 або новіший. [Правила додавання модулів](site/README.md).

[Стан білда](BUILD.md) · [Черга](TODO.md) · [Правила](AGENTS.md) · [Відновлення](prompts/resume.md)

## Робочі папки
У Codex відкрий відповідну папку як локальний проєкт. Почни чат у режимі Local і передай вміст стартового файла. Git worktree уже створено. Якщо чат існує, продовжуй у ньому після звірки шляху.

| Чат і промт | Гілка | Папка |
|---|---|---|
| [00 — Головний штаб](prompts/00-main.md) | `main` | `D:\GitHub\Duelist-Oro` |
| [01 — Дерево талантів](prompts/01-passive-tree.md) | `feature/passive-tree` | `D:\GitHub\Duelist-Oro-worktrees\01-passive-tree` |
| [02 — Механіки та формули](prompts/02-mechanics.md) | `feature/mechanics` | `D:\GitHub\Duelist-Oro-worktrees\02-mechanics` |
| [03 — Сходження](prompts/03-ascendancy.md) | `feature/ascendancy` | `D:\GitHub\Duelist-Oro-worktrees\03-ascendancy` |
| [04 — Здібності](prompts/04-skills.md) | `feature/skills` | `D:\GitHub\Duelist-Oro-worktrees\04-skills` |
| [05 — Екіпірування](prompts/05-equipment.md) | `feature/equipment` | `D:\GitHub\Duelist-Oro-worktrees\05-equipment` |
| [06 — Виживання](prompts/06-defence.md) | `feature/defence` | `D:\GitHub\Duelist-Oro-worktrees\06-defence` |
| [07 — Тестування](prompts/07-testing.md) | `feature/testing` | `D:\GitHub\Duelist-Oro-worktrees\07-testing` |

Попередній чат «Древо талантов» має окрему папку. Для нової роботи використовуй 01. [Походження копії](archive/README.md).

## Контроль
У PowerShell із main виконай `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\check.ps1`. Перевірка читає локальні гілки, шляхи, файли й стан Git. Незбережені зміни відображаються окремо.

Worktree мають спільну історію й окремі файли. Після коміту передай SHA у 00. Порядок перевірки описано в AGENTS.md. GitHub не потрібен для локального обміну. На іншому ПК після отримання гілок створи для кожної папки відповідний worktree командою `git worktree add <шлях> <гілка>` з main.
