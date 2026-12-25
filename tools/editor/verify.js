const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
for (const file of ['js/rules','js/time','data/art','data/common','data/gear','js/shop','js/chapter','js/encounter',
  'js/inventory','js/gear','js/traits','js/state','js/battle','js/reach','js/wander','data/wander','js/companion',
  'data/companions','js/text-fx','js/validate']) require(path.join(root, file));
require('./project');

module.exports = function verify(project) {
  const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script\s+src=["']data\/(chapter\d+\.js)["']/g)].map(m => m[1]);
  const issues = loadProject(project);
  if (files.join() !== Object.keys(project.chapters).join()) issues.push({level:'오류', msg:'index.html의 장 파일 순서와 data 폴더를 확인하세요.'});
  return issues;
};
