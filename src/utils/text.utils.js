function tokenize(text) {
  return (text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter(x => x.length > 1);
}
function splitIntoChunks(text, maxChars = 900) {
  return text.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean)
    .flatMap(p => p.length <= maxChars ? [p] : Array.from({length: Math.ceil(p.length/maxChars)}, (_,i) => p.slice(i*maxChars,(i+1)*maxChars)));
}
module.exports = { tokenize, splitIntoChunks };
