# asoiaf-cli

A command-line companion and Agent Skill for exploring the world of *A Song of Ice and Fire* (ASOIAF).

**Status: in design.** The first release will focus on *House of the Dragon* (HOTD), including the historical figures and dragons needed to follow its family trees. *Game of Thrones* (GOT) is a possible future dataset.

## Planned queries

- Trace a family tree or find how two characters are related.
- Look up a house, its seat, and the families sworn to it.
- Compare dragons by size and distinctive features, or look up their riders.

## Command preview

These examples illustrate the proposed interface. The CLI and Agent Skill are still in development.

```sh
asoiaf relation "Ormund Hightower" "Daeron Targaryen"
asoiaf house tree Targaryen --series hotd
hotd dragon compare Vhagar Caraxes
```

The first release will use `hotd` as its default dataset. The shortcut `hotd` will select the same dataset as `asoiaf --series hotd`.

| Option | Purpose | Default |
| --- | --- | --- |
| `--series` | Select the series dataset. Only `hotd` is planned for the first release. | `hotd` |
| `--canon` | Use the television adaptation, the books, or compare both. | `show` |
| `--detail` | Choose a short answer or a detailed account. | `simple` |

Simple character profiles omit death details. Family trees and rider histories can still reveal plot developments.

## License

[MIT](LICENSE)
