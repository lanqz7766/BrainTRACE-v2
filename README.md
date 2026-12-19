<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/static/img/readme/banner_dark.svg">
    <img src="docs/static/img/readme/banner_light.svg" width="100%" alt="BrainTRACE v2: Benchmarking Vision-Language Models and Tool-Using Agents on Multi-Disease, Longitudinal Brain MRI">
  </picture>
</p>

<p align="center">
Qizhen Lan<sup>1</sup> · Hang Zhang<sup>2</sup> · Xiangchen Guan<sup>3</sup> · Jingwei Duan<sup>4</sup> · Yao Zhao<sup>4</sup> · Mengchen Fan<sup>5</sup><br>
Ruiqi Chen<sup>6</sup> · Shuheng Cao<sup>7</sup> · Xi Xiao<sup>5</sup> · Liang He<sup>8</sup> · Yanshan Wang<sup>2</sup> · Xiaoqian Jiang<sup>1</sup>
</p>
<p align="center"><sub>
<sup>1</sup>UTHealth Houston · <sup>2</sup>University of Pittsburgh · <sup>3</sup>Amazon · <sup>4</sup>The University of Texas MD Anderson Cancer Center<br>
<sup>5</sup>University of Alabama at Birmingham · <sup>6</sup>University of Michigan · <sup>7</sup>University of California, San Diego · <sup>8</sup>ETH Zurich
</sub></p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.27086"><img src="https://img.shields.io/badge/arXiv-2612.27086-b8460f?style=for-the-badge&logo=arxiv&logoColor=white" alt="arXiv 2612.27086"></a>
  <a href="https://lanqz7766.github.io/BrainTRACE-v2/"><img src="https://img.shields.io/badge/Project_page-e8894a?style=for-the-badge&logoColor=white" alt="Project page"></a>
  <a href="#citation"><img src="https://img.shields.io/badge/BibTeX-3a2f28?style=for-the-badge" alt="BibTeX"></a>
</p>

<br>

> **BrainTRACE v2** scores brain MRI reading from initial triage to a written longitudinal report. On the same 35 patients, 3D volumes and code bring no significant first-reading gain for four of five frontier models, and **BrainReader** raises all five by 21 to 26 points.

## One patient, six visits, one report

<p align="center"><img src="docs/static/img/reading.png" width="100%" alt="A complete reading with BrainReader on one glioma patient: six follow-up studies, the agent's tool use, and the three stages of a reading."></p>

BrainTRACE v2 is built with physicians across 18 datasets. It unites routine clinical scans, including normal studies, with annotated disease cohorts in 10,262 single-step questions and 35 multi-visit complete readings.

BrainReader is a model-agnostic harness for brain MRI reading. It gives an agent 18 radiology tools, including volume viewing, cross-visit alignment, and 3D lesion segmentation and measurement, with a one-page guide of 25 reading skills.

## Six levels, from recognizing a sequence to writing the report

<p align="center"><img src="docs/static/img/levels.png" width="62%" alt="The six levels of BrainTRACE v2."></p>

Levels 1 to 5 hold 10,262 single-step questions of 45 types on 5,483 patients: recognition, single-study findings, two-study comparison, multi-visit course and working diagnosis. Level 6 holds 35 complete readings. The model locks its full report before any question appears, and commits to a working diagnosis before it sees the disease-specific questions.

## 3D volumes and code alone are not enough

First-reading accuracy (%) on the 35 complete readings. The same five models read the same patients in three settings.

| Model | Fixed slices | Base agent | BrainReader |
|---|:---:|:---:|:---:|
| Qwen3.5-397B | 51.7 | 52.1 | **76.0** |
| DeepSeek V4.1 Flash | 54.8 | 54.5 | **80.5** |
| GPT-6.1 Sol | 55.1 | 68.2 | **79.5** |
| Claude Opus 5.5 | 60.6 | 61.0 | **81.5** |
| Gemini 3.8 Flash | 55.8 | 54.5 | **81.8** |

**Fixed slices**: a VLM views fixed 2D slices of every visit. **Base agent**: the model gets the 3D volumes, a shell, Python and an image viewer. **BrainReader**: the base agent plus the 18 tools and the reading guide.

## Release

The task cards, BrainReader, the scoring code and the public-dataset questions will be released in this repository. Source images and reports stay with the original datasets and their access terms. BrainTRACE v2 is built on MR-RATE and 17 public datasets, each cited in the paper. We thank their providers.

## Citation

```bibtex
@article{lan2026braintracev2,
  title   = {BrainTRACE v2: Benchmarking Vision-Language Models and Tool-Using Agents on Multi-Disease, Longitudinal Brain MRI},
  author  = {Lan, Qizhen and Zhang, Hang and Guan, Xiangchen and Duan, Jingwei and Zhao, Yao and Fan, Mengchen and Chen, Ruiqi and Cao, Shuheng and Xiao, Xi and He, Liang and Wang, Yanshan and Jiang, Xiaoqian},
  journal = {arXiv preprint arXiv:2612.27086},
  year    = {2026},
  eprint  = {2612.27086},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV}
}
```
