"use client";

/**
 * " -- " DRAWN AS A DASH, ON EVERY SCREEN (site owner, 28 Nov 2026). The stored text is matched word for word to its sources
 * and stays as it is (copy/drawnText.ts); this draws it. It reads the page's text once it is on screen and again whenever
 * text is added or changed, and never touches a box the person types in. Layout only; states no law.
 */
import { useEffect } from "react";
import { drawnDash } from "../../src/lib/case-system/copy/drawnText";

const SKIP = new Set(["TEXTAREA", "INPUT", "SCRIPT", "STYLE", "CODE", "PRE"]);

function draw(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.nodeValue ?? "";
    if (!text.includes(" -- ") || SKIP.has(node.parentElement?.tagName ?? "") || node.parentElement?.isContentEditable) return;
    const drawn = drawnDash(text);
    if (drawn !== text) node.nodeValue = drawn;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || SKIP.has((node as Element).tagName) || !(node.textContent ?? "").includes(" -- ")) return;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) draw(text);
}

export function DrawnDashes() {
  useEffect(() => {
    draw(document.body);
    const observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === "characterData") draw(change.target);
        else change.addedNodes.forEach(draw);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, []);
  return null;
}
