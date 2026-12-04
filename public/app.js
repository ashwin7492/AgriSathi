const $ = id => document.getElementById(id);
const question = $("question");
async function api(path, body) {
  const response = await fetch(`/api${path}`, { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed");
  return result.data;
}
function busy(button, on, text) { button.disabled = on; button.textContent = on ? "Working…" : text; }
$("understand").addEventListener("click", async () => {
  if (!question.value.trim()) return alert("Enter a farmer question first.");
  const btn = $("understand"); busy(btn, true);
  try {
    const d = await api("/understand", {question: question.value});
    $("intent").className = "intent"; $("intent").replaceChildren();
    [["Crop",d.crop],["Category",d.query_category],["Specific entity",d.specific_entity]].forEach(([label,value]) => {
      const box=document.createElement("div");box.className="field";
      const small=document.createElement("small");small.textContent=label;
      const strong=document.createElement("strong");strong.textContent=value;
      box.append(small,strong);$("intent").append(box);
    });
  } catch(e) { $("intent").textContent=e.message; $("intent").className="placeholder"; }
  finally { busy(btn,false,"Understand query"); }
});
$("answer").addEventListener("click", async () => {
  if (!question.value.trim()) return alert("Enter a farmer question first.");
  const btn=$("answer");busy(btn,true);$("response").textContent="Searching local source documents…";$("sources").replaceChildren();
  try {
    const d=await api("/answer",{question:question.value,language:$("language").value});
    $("response").textContent=d.answer;$("response").className="response";
    $("answerState").textContent=d.abstained?"ABSTAINED":"SOURCE FOUND";
    d.sources.forEach(name=>{const tag=document.createElement("span");tag.className="source";tag.textContent=name;$("sources").append(tag);});
  } catch(e) { $("response").textContent=e.message;$("answerState").textContent="ERROR"; }
  finally { busy(btn,false,"Get source-based answer →"); }
});
async function health(){
  try {const r=await fetch("/api/health");const d=await r.json();$("health").textContent=d.ai.connected?`Local AI connected · ${d.ai.model}`:"Local AI offline — start Ollama";}
  catch {$("health").textContent="API unavailable";}
}
health();