// cspell:ignore agentflow cynefin eventmodeling gantt gitgraph mindmap sankey treemap treeview usecase wardley xychart
import {ERROR, GLOB_MERMAID} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Mermaid](https://mermaid.js.org) specific rules.
 * They also apply to `mermaid` and `mmd` code blocks in Markdown and MDX files.
 *
 * 📁 Default `files`: <code>**&#47;*.{mmd,mermaid}</code>
 */
export interface MermaidEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'mermaid'> {}

export default defineUnConfig<MermaidEslintConfigOptions>('mermaid', {
  enabledBy: {package: 'mermaid'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'mermaid');

  // Legend:
  // 🔴 - NOT in recommended

  configBuilder
    ?.addConfig([
      'mermaid',
      {
        filesDefault: [GLOB_MERMAID],
        parseWith: 'mermaid',
      },
    ])
    .addRule('agentflow-no-duplicate-description', ERROR)
    .addRule('agentflow-no-duplicate-direction', ERROR)
    .addRule('agentflow-no-duplicate-title', ERROR)
    .addRule('agentflow-no-empty-description-block', ERROR)
    .addRule('agentflow-no-ignored-text', ERROR)
    .addRule('agentflow-no-redefined-connector', ERROR)
    .addRule('agentflow-no-redefined-flow', ERROR)
    .addRule('agentflow-no-redefined-vertex', ERROR)
    .addRule('agentflow-no-spaced-stroke', ERROR) // 🔴
    .addRule('agentflow-no-unclosed-description-block', ERROR) // 🔴
    .addRule('agentflow-no-undef', ERROR)
    .addRule('architecture-no-duplicate-description', ERROR)
    .addRule('architecture-no-duplicate-title', ERROR)
    .addRule('architecture-no-empty-description-block', ERROR)
    .addRule('architecture-no-reversed-marker', ERROR)
    .addRule('architecture-no-ungrouped-modifier', ERROR)
    .addRule('block-no-duplicate-block', ERROR)
    .addRule('block-no-duplicate-columns', ERROR)
    .addRule('block-no-edge-chain', ERROR)
    .addRule('block-no-edge-in-composite-head', ERROR)
    .addRule('block-no-invalid-direction', ERROR)
    .addRule('block-no-mismatched-edge', ERROR)
    .addRule('block-no-mismatched-shape', ERROR)
    .addRule('block-no-redefined-style', ERROR)
    .addRule('block-no-spaced-class-id', ERROR)
    .addRule('block-no-undef', ERROR)
    .addRule('block-no-useless-width', ERROR)
    .addRule('c4-no-duplicate-description', ERROR)
    .addRule('c4-no-duplicate-style', ERROR)
    .addRule('c4-no-duplicate-title', ERROR)
    .addRule('c4-no-invalid-attribute-key', ERROR)
    .addRule('c4-no-redefined-element', ERROR)
    .addRule('c4-no-undef', ERROR)
    .addRule('c4-no-useless-argument', ERROR)
    .addRule('class-no-bare-class-name', ERROR)
    .addRule('class-no-duplicate-description', ERROR)
    .addRule('class-no-duplicate-title', ERROR)
    .addRule('class-no-ignored-text', ERROR)
    .addRule('class-no-inline-comment', ERROR) // 🔴
    .addRule('class-no-redefined-class', ERROR)
    .addRule(
      'class-no-unclosed-backquote', // cspell:disable-line
      ERROR,
    )
    .addRule('class-no-undef', ERROR)
    .addRule('cynefin-no-duplicate-description', ERROR)
    .addRule('cynefin-no-duplicate-title', ERROR)
    .addRule('cynefin-no-empty-description-block', ERROR)
    .addRule('cynefin-no-redefined-domain', ERROR)
    .addRule('er-no-duplicate-description', ERROR)
    .addRule('er-no-duplicate-title', ERROR)
    .addRule('er-no-empty-description-block', ERROR)
    .addRule('er-no-ignored-text', ERROR) // 🔴
    .addRule('er-no-redefined-entity', ERROR)
    .addRule('er-no-unclosed-description-block', ERROR) // 🔴
    .addRule('er-no-undef', ERROR)
    .addRule('eventmodeling-no-duplicate-description', ERROR)
    .addRule('eventmodeling-no-duplicate-title', ERROR)
    .addRule('eventmodeling-no-empty-description-block', ERROR)
    .addRule('eventmodeling-no-redefined-data', ERROR)
    .addRule('eventmodeling-no-unclosed-description-block', ERROR) // 🔴
    .addRule('eventmodeling-no-undef', ERROR)
    .addRule('flowchart-no-duplicate-description', ERROR)
    .addRule('flowchart-no-duplicate-direction', ERROR)
    .addRule('flowchart-no-duplicate-title', ERROR)
    .addRule('flowchart-no-empty-description-block', ERROR)
    .addRule('flowchart-no-ignored-text', ERROR)
    .addRule('flowchart-no-redefined-subgraph', ERROR)
    .addRule('flowchart-no-redefined-vertex', ERROR)
    .addRule('flowchart-no-spaced-stroke', ERROR) // 🔴
    .addRule('flowchart-no-unclosed-description-block', ERROR) // 🔴
    .addRule('flowchart-no-undef', ERROR)
    .addRule('gantt-no-duplicate-description', ERROR)
    .addRule('gantt-no-duplicate-id', ERROR)
    .addRule('gantt-no-duplicate-setting', ERROR)
    .addRule('gantt-no-duplicate-title', ERROR)
    .addRule('gantt-no-empty-description-block', ERROR)
    .addRule('gantt-no-invalid-tag', ERROR)
    .addRule('gantt-no-undef', ERROR)
    .addRule('gantt-no-unknown-exclude', ERROR)
    .addRule('gitgraph-no-duplicate-description', ERROR)
    .addRule('gitgraph-no-duplicate-option', ERROR)
    .addRule('gitgraph-no-duplicate-title', ERROR)
    .addRule('gitgraph-no-empty-description-block', ERROR)
    .addRule('gitgraph-no-redefined-commit', ERROR)
    .addRule('journey-no-duplicate-description', ERROR)
    .addRule('journey-no-duplicate-title', ERROR)
    .addRule('journey-no-empty-description-block', ERROR)
    .addRule('journey-no-empty-person', ERROR)
    .addRule('journey-no-ignored-text', ERROR)
    .addRule('journey-no-invalid-score', ERROR)
    .addRule('kanban-no-duplicate-section', ERROR)
    .addRule('mindmap-no-duplicate-decoration', ERROR)
    .addRule('mindmap-no-mismatched-shape', ERROR)
    .addRule('no-duplicate-init-key', ERROR)
    .addRule('no-invalid-init-directive', ERROR)
    .addRule('no-unclosed-directive', ERROR)
    .addRule('packet-no-duplicate-description', ERROR)
    .addRule('packet-no-duplicate-title', ERROR)
    .addRule('packet-no-empty-description-block', ERROR)
    .addRule('pie-no-duplicate-description', ERROR)
    .addRule('pie-no-duplicate-label', ERROR)
    .addRule('pie-no-duplicate-title', ERROR)
    .addRule('pie-no-empty-description-block', ERROR)
    .addRule('quadrant-no-duplicate-description', ERROR)
    .addRule('quadrant-no-duplicate-style', ERROR)
    .addRule('quadrant-no-duplicate-title', ERROR)
    .addRule('quadrant-no-empty-description-block', ERROR)
    .addRule('quadrant-no-invalid-color', ERROR)
    .addRule('quadrant-no-invalid-coordinate', ERROR)
    .addRule('quadrant-no-redefined-axis', ERROR)
    .addRule('quadrant-no-redefined-class', ERROR)
    .addRule('quadrant-no-redefined-quadrant', ERROR)
    .addRule('quadrant-no-undef', ERROR)
    .addRule('radar-no-duplicate-description', ERROR)
    .addRule('radar-no-duplicate-entry', ERROR)
    .addRule('radar-no-duplicate-option', ERROR)
    .addRule('radar-no-duplicate-title', ERROR)
    .addRule('radar-no-empty-description-block', ERROR)
    .addRule('radar-no-mismatched-entry-count', ERROR)
    .addRule('radar-no-reversed-range', ERROR)
    .addRule('radar-no-unclosed-description-block', ERROR) // 🔴
    .addRule('radar-no-undef', ERROR)
    .addRule('railroad-no-duplicate-description', ERROR)
    .addRule('railroad-no-duplicate-title', ERROR)
    .addRule('railroad-no-empty-description-block', ERROR)
    .addRule('requirement-no-duplicate-description', ERROR)
    .addRule('requirement-no-duplicate-field', ERROR)
    .addRule('requirement-no-duplicate-name', ERROR)
    .addRule('requirement-no-duplicate-title', ERROR)
    .addRule('requirement-no-empty-description-block', ERROR)
    .addRule('requirement-no-ignored-text', ERROR)
    .addRule('requirement-no-unclosed-description-block', ERROR) // 🔴
    .addRule('requirement-no-undef', ERROR)
    .addRule('sankey-no-empty-node', ERROR)
    .addRule('sankey-no-invalid-value', ERROR)
    .addRule('sequence-no-create-destroy', ERROR)
    .addRule('sequence-no-duplicate-description', ERROR)
    .addRule('sequence-no-duplicate-title', ERROR)
    .addRule('sequence-no-empty-description-block', ERROR)
    .addRule('sequence-no-ignored-text', ERROR)
    .addRule('sequence-no-invalid-json', ERROR)
    .addRule('sequence-no-link-without-separator', ERROR)
    .addRule('sequence-no-unclosed-description-block', ERROR) // 🔴
    .addRule('state-no-duplicate-description', ERROR)
    .addRule('state-no-duplicate-title', ERROR)
    .addRule('state-no-empty-description-block', ERROR)
    .addRule('state-no-ignored-text', ERROR)
    .addRule('state-no-unclosed-description-block', ERROR) // 🔴
    .addRule('state-no-undef', ERROR)
    .addRule('timeline-no-duplicate-description', ERROR)
    .addRule('timeline-no-duplicate-title', ERROR)
    .addRule('timeline-no-empty-description-block', ERROR)
    .addRule('treemap-no-duplicate-description', ERROR)
    .addRule('treemap-no-duplicate-title', ERROR)
    .addRule('treemap-no-empty-description-block', ERROR)
    .addRule('treemap-no-invalid-value', ERROR)
    .addRule('treeview-no-duplicate-annotation', ERROR)
    .addRule('treeview-no-duplicate-description', ERROR)
    .addRule('treeview-no-duplicate-title', ERROR)
    .addRule('treeview-no-empty-description-block', ERROR)
    .addRule('treeview-no-unclosed-description-block', ERROR)
    .addRule('usecase-no-duplicate-description', ERROR)
    .addRule('usecase-no-duplicate-direction', ERROR)
    .addRule('usecase-no-duplicate-metadata', ERROR)
    .addRule('usecase-no-duplicate-title', ERROR)
    .addRule('usecase-no-empty-description-block', ERROR)
    .addRule('usecase-no-redefined-class', ERROR)
    .addRule('usecase-no-unclosed-description-block', ERROR) // 🔴
    .addRule('venn-no-duplicate-style', ERROR)
    .addRule('venn-no-duplicate-subset', ERROR)
    .addRule('venn-no-duplicate-title', ERROR)
    .addRule('venn-no-ignored-text', ERROR)
    .addRule('venn-no-invalid-style-key', ERROR)
    .addRule('venn-no-undef', ERROR)
    .addRule('wardley-no-duplicate-annotations', ERROR)
    .addRule('wardley-no-duplicate-description', ERROR)
    .addRule('wardley-no-duplicate-evolution', ERROR)
    .addRule('wardley-no-duplicate-evolve', ERROR)
    .addRule('wardley-no-duplicate-pipeline', ERROR)
    .addRule('wardley-no-duplicate-size', ERROR)
    .addRule('wardley-no-duplicate-title', ERROR)
    .addRule('wardley-no-empty-description-block', ERROR)
    .addRule('wardley-no-ignored-link-label', ERROR)
    .addRule('wardley-no-redefined-node', ERROR)
    .addRule('wardley-no-undef', ERROR)
    .addRule('xychart-no-duplicate-description', ERROR)
    .addRule('xychart-no-duplicate-title', ERROR)
    .addRule('xychart-no-empty-description-block', ERROR)
    .addRule('xychart-no-extra-value', ERROR)
    .addRule('xychart-no-invalid-orientation', ERROR)
    .addRule('xychart-no-redefined-axis', ERROR)
    .addRule('xychart-no-unclosed-description-block', ERROR)
    .enableConfigTesterForPlugin('mermaid')
    .addOverrides();
});
