'use strict';
// Рядки GGG після підмін класу. Умовні ефекти не відповідають повному шаблону.
function treeContribution(nodes, choices = {}) {
  const stats = {};
  const flexible = [];
  const add = (key, value) => { stats[key] = (stats[key] ?? 0) + Number(value) };
  for (const node of nodes) {
    for (const text of node.stats) {
      let match;
      if ((match = /^(\d+)% increased Attack (Damage|Speed)$/.exec(text))) {
        add(match[2] === 'Damage' ? 'damagePct' : 'speedPct', match[1]);
      } else if ((match = /^\+(\d+)% to (Fire Resistance|all Elemental Resistances)$/.exec(text))) {
        add('fireRes', match[1]);
      } else if ((match = /^\+(\d+) to (Strength and Dexterity|Strength|Dexterity|Intelligence)$/.exec(text))) {
        for (const name of match[2].split(' and ')) add(name.slice(0,3).toLowerCase(), match[1]);
      } else if (text === '+5 to any Attribute') {
        flexible.push(node);
        const choice = choices[node.key];
        if (['str','dex','int'].includes(choice)) add(choice,5);
      }
    }
  }
  return {stats, flexible};
}
