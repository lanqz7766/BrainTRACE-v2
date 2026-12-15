<h1 align="center">BrainTRACE v2</h1>
<p align="center"><b>Benchmarking Vision-Language Models and Tool-Using Agents on Multi-Disease, Longitudinal Brain MRI</b></p>
<p align="center">
Qizhen Lan, Hang Zhang, Xiangchen Guan, Jingwei Duan, Yao Zhao, Mengchen Fan,<br>
Ruiqi Chen, Shuheng Cao, Xi Xiao, Liang He, Yanshan Wang, Xiaoqian Jiang
</p>
<p align="center"><a href="https://lanqz7766.github.io/BrainTRACE-v2/">Project page</a></p>

<p align="center"><img src="docs/static/img/reading.png" width="92%" alt="A complete reading with BrainReader on one glioma patient: six follow-up studies, the agent's tool use, and the three stages of a reading."></p>

BrainTRACE v2 evaluates clinical brain MRI reading from initial triage to a fact-scored longitudinal report. It spans 18 datasets with 10,262 single-step questions built with physicians and 35 multi-visit complete readings.

BrainReader is a model-agnostic harness for brain MRI reading. It gives an agent 18 radiology tools and a one-page guide of 25 reading skills.

## Main result

First-reading accuracy (%) on the 35 complete readings. The same five models read the same patients in three settings.

| Model | Fixed slices | Base agent | BrainReader |
|---|---:|---:|---:|
| Qwen3.5-397B | 51.7 | 52.1 | **76.0** |
| DeepSeek V4.1 Flash | 54.8 | 54.5 | **80.5** |
| GPT-6.1 Sol | 55.1 | 68.2 | **79.5** |
| Claude Opus 5.5 | 60.6 | 61.0 | **81.5** |
| Gemini 3.8 Flash | 55.8 | 54.5 | **81.8** |

## Release

The task cards, BrainReader, the scoring code and the public-dataset questions will be released in this repository. Source images and reports stay with the original datasets and their access terms.

## Citation

```bibtex
@article{lan2026braintracev2,
  title   = {BrainTRACE v2: Benchmarking Vision-Language Models and Tool-Using Agents on Multi-Disease, Longitudinal Brain MRI},
  author  = {Lan, Qizhen and Zhang, Hang and Guan, Xiangchen and Duan, Jingwei and Zhao, Yao and Fan, Mengchen and Chen, Ruiqi and Cao, Shuheng and Xiao, Xi and He, Liang and Wang, Yanshan and Jiang, Xiaoqian},
  journal = {arXiv preprint},
  year    = {2026}
}
```
