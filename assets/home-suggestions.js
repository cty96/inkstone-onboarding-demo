/* Recommended research tasks used by the final onboarding highlight. */
(function(){
  var root=document.createElement('section');root.id='home-suggestions';root.className='home-suggestions';root.setAttribute('aria-label','推荐科研任务');
  document.querySelector('#taskview .composer').after(root);
  var ta=document.getElementById('ta'),icon=SHELL.icon,esc=MARKET.esc,group='',more=false;
  var STARTERS = [
    { id: 'literature', label: '文献调研', icon: 'search', skills: ['Paper-Research-Assistant', 'Paper-Research-Assistant', 'Paper-Research-Assistant'], examples: [
      ['梳理一个方向的研究进展', '帮我梳理【研究主题】近五年的研究进展，比较主要方法、核心结论和现有争议，并列出可核对的文献来源。'],
      ['比较几种方法的优缺点', '围绕【研究问题】，比较主要研究方法的适用条件、数据要求、优势和局限，用对照表整理，并给出文献依据。'],
      ['寻找值得继续研究的问题', '围绕【研究方向】，梳理已有工作尚未解决的问题，区分有文献支持的研究空白与待验证的设想，并建议可行的切入点。']
    ] },
    { id: 'paper', label: '读论文', icon: 'book', skills: ['paper-deepreading', 'research-literature-synthesis', 'paper-deepreading'], examples: [
      ['精读一篇论文', '阅读我上传的论文，整理研究问题、研究方法、主要创新、核心结果和局限，并标注对应的章节、图表或原文依据。'],
      ['对比多篇论文', '对比我上传的几篇论文，按研究问题、方法、数据、主要结果和局限整理对照表，说明它们的一致之处与分歧。'],
      ['解释论文中的方法与公式', '结合我上传的论文，解释【方法或公式】的作用、变量含义和关键假设，用一个简单例子帮助我理解，并指出适用边界。']
    ] },
    { id: 'data', label: '分析数据', icon: 'tTable', skills: ['exploratory-data-analysis', 'statistical-analysis', 'statistical-analysis'], examples: [
      ['检查数据质量', '检查我上传的数据，整理字段含义、缺失值、重复记录和潜在异常，说明哪些问题需要处理。先给出检查结果和处理建议，不直接覆盖原始文件。'],
      ['比较不同组别', '根据我上传的数据，比较【分组字段】中不同组别的差异。先确认指标、数据类型和研究假设，再建议适合的分析方法；输出效应大小、区间估计、图表和分析代码。'],
      ['探索变量之间的关系', '分析我上传的数据中【变量】之间的关系，先检查数据质量和分析前提，再生成探索图表与统计结果，区分相关关系和因果解释。']
    ] },
    { id: 'figure', label: '科研绘图', icon: 'chart', skills: ['scientific-visualization', 'scientific-visualization', 'scientific-visualization'], examples: [
      ['根据数据选择合适的图', '根据我上传的数据，为【想表达的结论】推荐合适的图表，说明选择理由，并生成示例图与可复现的绘图代码。'],
      ['绘制一张论文图', '使用我上传的数据绘制【图表类型】，明确变量、单位、分组和误差线含义。生成适合论文使用的 SVG 图和完整绘图代码。'],
      ['改进已有图表', '检查我上传的图表或绘图代码，改进标注、配色、信息层级和可读性。保留原始数据及统计含义，说明修改理由；需要源数据时先列出。']
    ] },
    { id: 'writing', label: '学术写作', icon: 'pen', skills: ['scientific-manuscript-editor', 'scientific-manuscript-editor', 'scientific-manuscript-editor'], examples: [
      ['润色一段论文文字', '润色下面这段【论文草稿】，提升表达的清晰度与逻辑连贯性，保留原意和证据强度，不新增实验结果或引用，并说明主要修改。'],
      ['整理一份论文摘要', '根据我提供的【论文材料】，按研究背景、问题、方法、结果和结论整理摘要。缺少的数据或结论请明确标注，不自行补写。'],
      ['起草审稿意见回复', '根据【审稿意见与已有修改】，逐条整理回复草稿，说明回应依据和修改位置；尚未完成的分析请单独列出。']
    ] },
    { id: 'design', label: '研究方案', icon: 'flask', skills: ['scientific-brainstorming', 'scientific-critical-thinking', 'research-tool-router'], examples: [
      ['把研究想法整理成方案', '围绕【研究想法】，明确研究问题与假设，整理技术路线、所需数据、验证方式、预期产物及主要风险，并列出需要我补充的信息。'],
      ['检查实验设计是否完整', '检查下面的【实验设计】，重点关注对照、重复、混杂因素、测量指标和分析方法，指出缺漏与改进建议，不编造实验条件。'],
      ['规划一个可执行的研究任务', '把【研究目标】拆成可执行的步骤，说明各步输入、所需工具、输出及验收方式，标出需要确认的关键决定。']
    ] }
  ];

  function render(){
    var current=STARTERS.find(function(x){return x.id===group});
    root.hidden=!!ta.value.trim();
    root.innerHTML=current?'<div class="hs-head"><h2>'+esc(current.label)+'</h2><button class="hs-action" type="button" data-hs-back>返回</button></div><div class="hs-examples">'+current.examples.map(function(x,i){return '<button type="button" data-hs-example="'+i+'"><span>'+esc(x[0])+'</span></button>'}).join('')+'</div>':'<div class="hs-chips">'+STARTERS.slice(0,more?STARTERS.length:4).map(function(x){return '<button type="button" class="hs-chip" data-hs-group="'+x.id+'">'+icon(x.icon)+'<span>'+esc(x.label)+'</span></button>'}).join('')+'<button type="button" class="hs-more" data-hs-more>'+ (more?'收起':'更多') +'</button></div>';
  }
  root.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-hs-group'))group=b.dataset.hsGroup;
    else if(b.hasAttribute('data-hs-back'))group='';
    else if(b.hasAttribute('data-hs-more'))more=!more;
    else if(b.hasAttribute('data-hs-example')){var current=STARTERS.find(function(x){return x.id===group});ta.value=current.examples[+b.dataset.hsExample][1];ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus();var slot=/【[^】]+】/.exec(ta.value);if(slot)ta.setSelectionRange(slot.index,slot.index+slot[0].length);group='';}
    render();
  });
  ta.addEventListener('input',render);
  window.TASK_SUGGESTIONS=function(){group='';render()};render();
})();
