/*! InstantDataScraperNext - 2025-01-29 */

function e(e){return Math.max.apply(null,Object.keys(e).map(function(t){return e[t]}))}function t(e,t){return(t||".")+e.replace(/[!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~]/g,"\\$&").trim()}function o(e){return(e.attr("class")||"").trim().split(/\s+/).filter(function(e){return e.length>0})}function n(e){var t=$(e).children(),n={},r={};t.each(function(){if(!["script","img","meta","style"].includes(this.nodeName.toLowerCase())&&$(this).text().trim().length){var e=o($(this)).sort(),t=e.join(" ");t in r||(r[t]=0),r[t]++,e.forEach(function(e){e in n||(n[e]=0),n[e]++})}});var l=Object.keys(r).filter(function(e){return r[e]>=t.length/2-2});if(l.length||(l=Object.keys(n).filter(function(e){return n[e]>=t.length/2-2})),$(e).width()*$(e).height()>5e4&&t.length,!l.length||1===l.length&&""===l[0])return{children:t.filter(function(){return this.nodeName?!["script","img","meta","style"].includes(this.nodeName.toLowerCase())&&!!$(this).text().trim().length:(console.log("???",this),!1)}),goodClasses:[]};return{children:t.filter(function(){var e=!1,t=$(this);return l.forEach(function(o){e|=function(e,t){for(var o=t.split(" "),n=0;n<o.length;n++)if(!e.hasClass(o[n]))return!1;return!0}(t,o)}),e}),goodClasses:l}}var r=[],l=0,s=5;function a(e){e&&e.length;var t=$("body").width()*$("body").height();$("body *").each(function(){if(area=this.offsetWidth*this.offsetHeight,!(isNaN(area)||area<.02*t)){var e=n(this),o=e.children,l=o.length;if(!(isNaN(l)||l<3)){var s=area*l*l;r.push({table:this,goodClasses:e.goodClasses,area:area,children:o,text:o.text(),score:s,selector:w(this),type:"selector"})}}}),r=r.sort((e,t)=>t.score-e.score).slice(0,s),console.log("findTables:",r)}function i(){var e=(l+r.length-1)%r.length;$(r[e].table).removeClass("tablescraper-selected-table"),$(r[e].children).removeClass("tablescraper-selected-row"),$(r[l].table).addClass("tablescraper-selected-table"),$(r[l].children).addClass("tablescraper-selected-row")}function c(){$("*").removeClass("tablescraper-selected-table"),$("*").removeClass("tablescraper-selected-row")}function u(e){return e.clone().children().remove().end().text()}var h,d,f=new Set;function g(e){var t=sha256.create();return t.update(e),t.hex()}function m(e){if(null===localStorage.getItem("visited"))return!1;{const t=g(e),o=JSON.parse(localStorage.getItem("visited"));return o[o.length-1]===t||o[o.length-2]===t}}function v(e){null===localStorage.getItem("visited")&&localStorage.setItem("visited",JSON.stringify([]));const t=JSON.parse(localStorage.getItem("visited"));t.push(g(e)),localStorage.setItem("visited",JSON.stringify(t))}function p(e){for(;e.length;){if($(e).length)return $(e);e=e.split(">").slice(1).join(">")}return null}async function b(e,t){if(t){var s=p(t);if(console.log("getTableData:",t,s),!s)return e({error:"Table not found"}),void console.log("Table not found");r.length||(r=[{}]);var a=n(s),c=a.children;return m(c.text())?(checkDataChangeWithRetry(t, e),void console.log("Table not changed - checking with retry")):(r[l].table=s,r[l].children=c,r[l].goodClasses=a.goodClasses,r[l].text=c.text(),v(c.text()),i(),void b(e))}var h=[];r[l].children.each(function(){var e={},t=[];function n(o,n,r){if(o){var l=n+(r?" "+r:""),s=l,a=0;t.forEach(e=>{e==n&&a++}),a>1&&(s=l+" "+a),e[s]=o}}!function e(r,l,s){if(s.nodeName){var a=l+"/"+s.nodeName.toLowerCase()+o(r).map(e=>"."+e).join("");t.push(a),n(u(r).trim(),a),n(r.prop("href"),a,"href"),n(r.prop("src"),a,"src"),r.children().each(function(){e($(this),a,this)})}else console.log("what???",s)}($(this),"",this),Object.keys(e).length&&h.push(e)}),e({data:h,tableId:l,tableSelector:r[l].selector,goodClasses:r[l].goodClasses})}

// Enhanced function to check if page is fully loaded
function isPageFullyLoaded() {
    return new Promise((resolve) => {
        if (document.readyState === 'complete') {
            setTimeout(() => {
                const hasActiveRequests = performance.getEntriesByType('navigation')[0] && 
                    performance.getEntriesByType('navigation')[0].loadEventEnd === 0;
                const images = document.querySelectorAll('img');
                const imagesLoaded = Array.from(images).every(img => img.complete);
                resolve(!hasActiveRequests && imagesLoaded);
            }, 1000);
        } else {
            resolve(false);
        }
    });
}

// Enhanced function to check if data is truly unchanged or just loading
async function checkDataChangeWithRetry(selector, callback) {
    const currentData = getCurrentTableData(selector);
    const currentHash = g(currentData);
    
    // Wait longer for page to load after next button click
    await new Promise(resolve => setTimeout(resolve, 3000));
    const newData = getCurrentTableData(selector);
    const newHash = g(newData);
    
    if (currentHash === newHash) {
        // Check if page is fully loaded
        const isLoaded = await isPageFullyLoaded();
        if (!isLoaded) {
            // Wait even longer if page is still loading
            await new Promise(resolve => setTimeout(resolve, 5000));
            const finalData = getCurrentTableData(selector);
            const finalHash = g(finalData);
            if (currentHash === finalHash) {
                // Only mark as finished if we're sure the page has fully loaded
                callback({error: "Table not changed after full page load. This might be the last page.", errorId: "finished"});
            } else {
                processNewTableData(selector, finalData, callback);
            }
        } else {
            // Page is loaded but data unchanged - this could be the last page
            callback({error: "Table not changed after page load. This might be the last page.", errorId: "finished"});
        }
    } else {
        processNewTableData(selector, newData, callback);
    }
}

// Helper function to process new table data
function processNewTableData(selector, data, callback) {
    const element = p(selector);
    if (!element) {
        callback({error: "Table not found"});
        return;
    }
    const analysis = n(element);
    const children = analysis.children;
    r[l].table = element;
    r[l].children = children;
    r[l].goodClasses = analysis.goodClasses;
    r[l].text = children.text();
    v(children.text());
    i();
    processTableData(callback);
}

// Process table data into structured format
function processTableData(callback) {
    var h = [];
    r[l].children.each(function() {
        var e = {}, t = [];
        function n(o, n, r) {
            if (o) {
                var l = n + (r ? " " + r : ""), s = l, a = 0;
                t.forEach(e => { e == n && a++ });
                a > 1 && (s = l + " " + a);
                e[s] = o;
            }
        }
        !function e(r, l, s) {
            if (s.nodeName) {
                var a = l + "/" + s.nodeName.toLowerCase() + o(r).map(e => "." + e).join("");
                t.push(a);
                n(u(r).trim(), a);
                n(r.prop("href"), a, "href");
                n(r.prop("src"), a, "src");
                r.children().each(function() { e($(this), a, this) });
            } else console.log("what???", s);
        }($(this), "", this);
        Object.keys(e).length && h.push(e);
    });
    callback({data: h, tableId: l, tableSelector: r[l].selector, goodClasses: r[l].goodClasses});
}

// Helper function to get current table data
function getCurrentTableData(selector) {
    const element = p(selector);
    if (!element) return "";
    const analysis = n(element);
    const children = analysis.children;
    return children.text();
}
function w(e){return $(e).trigger("mouseleave"),$(e).trigger("blur"),$(e).parents().addBack().not("html").not("body").map(function(){var e=this.tagName.toLowerCase();return"string"==typeof this.id&&this.id.trim()&&!this.id.match(/\d+/g)?e+=t(this.id,"#"):"string"==typeof this.className&&this.className.trim()&&(e+=t(this.className).replace(/\s+/g,".")),e}).get().join(">")}
// hightlight lên phần tử rê chuột // 
function x(e){
    window.focus();
    
    // Function to highlight element on hover
    d = function(e){
        $("*").removeClass("tablescraper-hover");
        $(this).addClass("tablescraper-hover");
    };
    function buildRefinedSelector($el){
        try{
            var tag = ($el.prop('tagName')||'').toLowerCase() || '*';
            var classes = ($el.attr('class')||'').trim().split(/\s+/).filter(Boolean).map(function(c){ return '.'+c; }).join('');
            var aria = $el.attr('aria-label');
            var rel = $el.attr('rel');
            var href = $el.attr('href');
            var attrPart = '';
            if (aria) attrPart += '[aria-label="'+aria.replace(/"/g,'\\"')+'"]';
            else if (rel) attrPart += '[rel="'+rel.replace(/"/g,'\\"')+'"]';
            else if (href && href !== '#') attrPart += '[href="'+href.replace(/"/g,'\\"')+'"]';
            var selector = tag + classes + attrPart;
            return selector;
        } catch(_){ return null; }
    }
    
    // Function to handle click and validate button
    h = function(t){
        return t.preventDefault(), 
        function t(o){
            $("*").off("click",h).off("mouseenter",d);
            $(".tablescraper-hover").removeClass("tablescraper-hover");
            $(".tablescraper-next-button").removeClass("tablescraper-next-button");
            
            var clickedElement = $(o.target);
            var selector = w(o.target);
            
            // Validate if this looks like a next button
            var isValidNextButton = validateNextButton(clickedElement);
            
            // Try to refine selector using attributes (aria-label/rel/href/classes)
            var refined = buildRefinedSelector(clickedElement);
            if (refined && $(refined).length){ selector = refined; }
            
            if (isValidNextButton) {
                clickedElement.addClass("tablescraper-next-button");
                console.log("Next button selector:", selector);
                e({selector: selector});
            } else {
                // Show detailed warning with more context
                var elementInfo = {
                    text: clickedElement.text().trim(),
                    href: clickedElement.attr('href') || 'N/A',
                    classes: clickedElement.attr('class') || 'N/A',
                    id: clickedElement.attr('id') || 'N/A',
                    isInPagination: clickedElement.closest('.pagination, .pager, .page-nav, .nav').length > 0
                };
                
                var warningMessage = "This doesn't look like a typical 'Next' button.\n\n" +
                    "Element details:\n" +
                    "• Text: '" + elementInfo.text + "'\n" +
                    "• Href: " + elementInfo.href + "\n" +
                    "• Classes: " + elementInfo.classes + "\n" +
                    "• ID: " + elementInfo.id + "\n" +
                    "• In pagination: " + (elementInfo.isInPagination ? "Yes" : "No") + "\n\n" +
                    "Are you sure this is the correct next page button?\n" +
                    "Click OK to proceed or Cancel to try again.";
                
                var confirmNext = confirm(warningMessage);
                
                if (confirmNext) {
                    clickedElement.addClass("tablescraper-next-button");
                    console.log("Next button selector (user confirmed):", selector);
                    console.log("Element details:", elementInfo);
                    e({selector: selector});
                } else {
                    // Restart the selection process
                    setTimeout(() => {
                        $("*").click(h).on("mouseenter", d);
                    }, 100);
                }
            }
        }(t), !1;
    };
    
    $("*").click(h).on("mouseenter", d);
}

// Function to validate if clicked element looks like a next button
function validateNextButton(element) {
    var text = element.text().trim().toLowerCase();
    var href = element.attr('href') || '';
    var classes = element.attr('class') || '';
    var id = element.attr('id') || '';
    var title = element.attr('title') || '';
    var ariaLabel = element.attr('aria-label') || '';
    
    // Get all text content including nested elements
    var allText = element.find('*').addBack().text().trim().toLowerCase();
    
    // Check for next button indicators (expanded list)
    var nextIndicators = [
        'next', '>', '→', '»', 'continue', 'more', 'load more', 
        'show more', 'view more', 'see more', 'next page', 'page next',
        'forward', 'advance', 'proceed', 'go next', 'next step',
        'sau', 'tiếp theo', 'trang sau', 'trang tiếp theo'
    ];
    
    // Check for end button indicators (negative indicators)
    var endIndicators = [
        'end', 'finish', 'done', 'complete', 'last', 'final', 
        'close', 'stop', 'exit', 'back', 'previous', 'prev', 
        'first', 'start', 'begin', 'home', 'cuối', 'kết thúc',
        'trang cuối', 'trang đầu', 'đầu trang'
    ];
    
    // Check for pagination-specific patterns
    var paginationPatterns = {
        // Common pagination classes
        paginationClasses: /pagination|pager|nav|page-nav|page-control/i,
        // Common pagination IDs
        paginationIds: /pagination|pager|nav|page-nav|page-control/i,
        // Next button specific classes
        nextClasses: /next|forward|right|next-page|page-next/i,
        // End button specific classes  
        endClasses: /last|end|final|last-page|page-last/i
    };
    
    // Check all text content (including nested elements)
    var hasNextIndicator = nextIndicators.some(indicator => 
        text.includes(indicator) || 
        allText.includes(indicator) ||
        href.toLowerCase().includes(indicator) ||
        classes.toLowerCase().includes(indicator) ||
        id.toLowerCase().includes(indicator) ||
        title.toLowerCase().includes(indicator) ||
        ariaLabel.toLowerCase().includes(indicator)
    );
    
    var hasEndIndicator = endIndicators.some(indicator => 
        text.includes(indicator) || 
        allText.includes(indicator) ||
        href.toLowerCase().includes(indicator) ||
        classes.toLowerCase().includes(indicator) ||
        id.toLowerCase().includes(indicator) ||
        title.toLowerCase().includes(indicator) ||
        ariaLabel.toLowerCase().includes(indicator)
    );
    
    // Check for pagination context (expanded selectors for NodeFlair and similar sites)
    var isInPagination = paginationPatterns.paginationClasses.test(classes) || 
                        paginationPatterns.paginationIds.test(id) ||
                        element.closest('.pagination, .pager, .page-nav, .nav, .pagination-wrapper, .page-controls, .pagination-container, [class*="pagination"], [class*="pager"], [class*="page-nav"]').length > 0;
    
    // Check for specific next/end class patterns
    var hasNextClass = paginationPatterns.nextClasses.test(classes) || 
                      paginationPatterns.nextClasses.test(id);
    var hasEndClass = paginationPatterns.endClasses.test(classes) || 
                     paginationPatterns.endClasses.test(id);
    
    // If it has end indicators and is in pagination context, it's likely not a next button
    if (hasEndIndicator && isInPagination && !hasNextIndicator) {
        return false;
    }
    
    // If it has end class patterns, it's likely not a next button
    if (hasEndClass && !hasNextClass) {
        return false;
    }
    
    // If it has next indicators, it's likely a next button
    if (hasNextIndicator) {
        return true;
    }
    
    // If it has next class patterns, it's likely a next button
    if (hasNextClass) {
        return true;
    }
    
    // Check for common next button patterns
    var isArrow = /^[>→»]+$/.test(text) || /^[<←«]+$/.test(text);
    var isNumber = /^\d+$/.test(text) && parseInt(text) > 1;
    
    // Check if it's a number in pagination context (likely page number)
    if (isNumber && isInPagination) {
        // If it's a high number (like 8, 9, 10+), it might be next page
        var pageNum = parseInt(text);
        if (pageNum > 5) {
            return true;
        }
    }
    
    // If it's just an arrow pointing right, likely next
    if (isArrow) {
        return true;
    }
    
    // Check for disabled state (usually not next button)
    var isDisabled = element.prop('disabled') || 
                    element.hasClass('disabled') || 
                    element.attr('aria-disabled') === 'true';
    
    if (isDisabled) {
        return false;
    }
    
    // Check if element is clickable (has href or onclick)
    var isClickable = href.length > 0 || 
                     element.attr('onclick') || 
                     element.attr('data-href') ||
                     element.is('button') ||
                     element.is('a');
    
    if (!isClickable) {
        return false;
    }
    
    // Special handling for NodeFlair and similar sites with URL parameters
    if (href.includes('page=') && isInPagination) {
        var pageMatch = href.match(/page=(\d+)/);
        if (pageMatch) {
            var pageNum = parseInt(pageMatch[1]);
            // If it's a higher page number, likely next
            if (pageNum > 1) {
                return true;
            }
        }
    }
    
    // If text is empty or very short and in pagination context, might be an icon button
    if (text.length <= 3 && isInPagination) {
        return true;
    }
    
    // For pagination context, be more lenient
    if (isInPagination && !hasEndIndicator) {
        return true;
    }
    
    // Default to false for unclear cases
    return false;
}var y=!1;function C(e){var t=document.createEvent("MouseEvents");t.initMouseEvent("mousedown",!0,!0,window,1,e.x,e.y,e.x,e.y,!1,!1,!1,!1,0,null);var o=document.createEvent("MouseEvents");o.initMouseEvent("click",!0,!0,window,1,e.x,e.y,e.x,e.y,!1,!1,!1,!1,0,null);var n=document.createEvent("MouseEvents");n.initMouseEvent("mouseup",!0,!0,window,1,e.x,e.y,e.x,e.y,!1,!1,!1,!1,0,null),e.dispatchEvent(t),e.dispatchEvent(o),e.dispatchEvent(n)}async function N(e,t){let o=e=>{return new Promise((t,o)=>{e.scrollTop+5>=50?t(!0):(e.scrollTop=e.scrollTop+50,setTimeout(()=>{let o=e.scrollTop+5>=50;t(o)},10))})},n=(e,t)=>new Promise((o,n)=>{e.scrollTop=e.scrollTop+t,setTimeout(()=>{o()},1e3)}),r=document.querySelector(e);for(;r;){if(await o(r))break;r=r.parentElement}if(console.log("Element with scrollbar"),console.log(r),!r)return void t({error:"No element with a scrollbar found"});let l=!1,s=!1,a=$(e).children().length,i=r.scrollTop;for(;!l&&!s;)await n(r,1e3),l=a!=$(e).children().length,s=r.scrollTop==i,i=r.scrollTop;t({})}
// Scroll up (mirror of N, but upwards)
async function A(selector, cb){
    function findScrollableUp(el){
        while (el){
            if (el.scrollHeight > el.clientHeight && el.scrollTop > 0) return el;
            el = el.parentElement;
        }
        return null;
    }
    function stepUp(el, amount){
        return new Promise(resolve => { el.scrollTop = Math.max(0, el.scrollTop - amount); setTimeout(resolve, 500); });
    }
    // Also scroll the page up for visual feedback
    try { $("html, body").stop(true).animate({scrollTop: 0}, 800); } catch (e) {}
    let container = document.querySelector(selector);
    if (!container) return cb({error:"No element with a scrollbar found"});
    let scroller = findScrollableUp(container);
    if (!scroller) scroller = findScrollableUp(container.parentElement);
    if (!scroller) return cb({error:"No element with a scrollbar found"});
    let grown = false, stuck = false;
    let before = $(selector).children().length;
    let prev = scroller.scrollTop;
    for (;!grown && !stuck;){
        await stepUp(scroller, 800);
        grown = before !== $(selector).children().length;
        stuck = scroller.scrollTop === prev;
        prev = scroller.scrollTop;
    }
    cb({});
}
function T(){return new Promise(function(e,t){console.log("Scrolling down"),$("html, body").animate({scrollTop:$(document).height()},5e3),setTimeout(()=>{e()},5e3)})}function E(e){return new Promise(function(t,o){var n=$(e.rows),s=0,a=50;n.length*a>3e3&&(a=3e3/n.length),a<10&&(a=10),console.log("Lazy scrolling",n.length,a);var c=setInterval(function(){var o=$(e.rows);if(o.length>n.length&&r[l].robot.next_page&&((n=o).addClass("tablescraper-selected-row"),i()),s>=n.length||s*a>1e4)return clearInterval(c),void t();console.log("Scrolling to: ",n[s]),n[s].scrollIntoView(!1),s++},a)})}function S(e,t,o){
    var n=function(e){for(;e.length;){if($(e).length)return $(e);e=e.split(">").slice(1).join(">")}return null}(e);
    if(!n) return t(o?{error:"Next button not found",errorId:"error"}:{error:"No more next buttons: Finished crawling. Download CSV or Excel file",errorId:"finished"});

    function pickBestCandidate($set){
        if (!$set || !$set.length) return $set;
        // Prefer elements that are clearly "next" and not "last"
        var filtered = $set.filter(function(){
            var el = $(this);
            var aria = (el.attr('aria-label')||'').toLowerCase();
            var rel = (el.attr('rel')||'').toLowerCase();
            var txt = (el.text()||'').trim().toLowerCase();
            var isNextish = /next|tiếp|sau/.test(aria) || rel === 'next' || /^>$|^→$|^›$/.test(txt) || txt === 'next';
            var isLastish = /last|cuối|final/.test(aria) || rel === 'last' || txt === '»' || txt === '››';
            return isNextish && !isLastish;
        });
        if (filtered.length) return filtered;
        // Fallback: exclude obvious "last" even if arrow
        var notLast = $set.filter(function(){
            var el=$(this); var aria=(el.attr('aria-label')||'').toLowerCase(); var rel=(el.attr('rel')||'').toLowerCase(); var txt=(el.text()||'').trim();
            return !(/last|cuối|final/.test(aria) || rel==='last' || txt==='»');
        });
        return notLast.length ? notLast : $set;
    }

    // Highlight and click chosen element (use first, not last)
    var candidates = pickBestCandidate(n);
    var $target = candidates.first();
    $target.addClass("tablescraper-next-button");
    if (o) { t({}); return; }

    $("*").off("click",h).off("mouseenter",d);
    setTimeout(function(){
        try { C($target.get(0)); } catch(err) { console.log("Click simulation failed", err); }
        var host=(window.location&&window.location.hostname)||"";
        var isLinkedIn = host.indexOf("linkedin.com") !== -1;
        var initialDelayMs = 120;
        var postWindowScrollWaitMs = isLinkedIn ? 700 : 450;
        var finalWaitMs = isLinkedIn ? 1100 : 600;

        setTimeout(function(){
            try { if (window.scrollBy) { window.scrollBy({ top: 600, left: 0, behavior: 'smooth' }); } else { window.scrollTo(0,(window.pageYOffset||document.documentElement.scrollTop||0)+600); } } catch(e) {}
            setTimeout(function(){
                var doContainerScroll = function(done){
                    try { if (r && r[l] && r[l].selector){ N(r[l].selector, function(){ try{ done&&done(); }catch(_){} }); return; } } catch(_e) {}
                    try{ done&&done(); }catch(_){}
                };
                if (isLinkedIn){
                    doContainerScroll(function(){
                        try { if (window.scrollBy) { window.scrollBy({ top: 700, left: 0, behavior: 'smooth' }); } else { window.scrollTo(0,(window.pageYOffset||document.documentElement.scrollTop||0)+700); } } catch(e) {}
                        setTimeout(function(){ t({}) }, finalWaitMs);
                    });
                } else {
                    doContainerScroll(function(){ setTimeout(function(){ t({}) }, finalWaitMs); });
                }
            }, postWindowScrollWaitMs);
        }, initialDelayMs);
    }, 0);
}

function I(e){let t=document.documentElement.innerHTML;e({html:t=t.replace(/<\/?(!--)?(html|body|StartFragment|EndFragment)-*>/g,"")})}function j(e,t,o){let n=(t=t.replace(".tablescraper-selected-row","").split(" "))[0].split("/").filter(e=>e).slice(1).map(e=>e.split(".").map(e=>$.escapeSelector(e)).join("."));for(var r=0;r<n.length;r++){let t=e+" "+n.slice(0,r+1).join(">"),o=t+':not([class]:not([class=""]))';n[r].includes(".")||selectors_equivalent(t,o)||(n[r]=n[r]+':not([class]:not([class=""]))')}n=n.join(">");let l="";isNaN(t[t.length-1])?n.length>0&&(l=":eq(0)"):l=`:eq(${+t[t.length-1]-1})`;n+=l;o({selector:n})}chrome.runtime.onMessage.addListener(function(e,t,o){return"nextTable"==e.action||"findTables"==e.action?("findTables"==e.action?(r=[],a(e.robots)):(r.filter(e=>!e.robot).length||a(),l=(l+1)%r.length),i(),localStorage.removeItem("visited"),o({tableId:l,tableSelector:r[l].selector,robot:r[l].robot,href:window.location.href,hostname:window.location.hostname}),!0):"getTableData"==e.action?(b(o,e.selector),!0):"getNextButton"==e.action?(x(o),!0):"clickNext"==e.action?(S(e.selector,o),!0):"scrollDown"===e.action?(c(),N(e.selector,o),!0):"scrollUp"===e.action?(c(),A(e.selector,o),!0):"markNextButton"==e.action?(S(e.selector,o,!0),!0):void o({})});