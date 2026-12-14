---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
# 140–160 characters. Shown in Google results and social cards.
description: ""
date: {{ .Date }}
# Set when you meaningfully update a post; shows "Updated" and feeds dateModified.
# lastmod: {{ .Date }}
draft: true
# First category is the primary topic (breadcrumb + nav highlight): linux, home-lab, intune, programming, ...
categories:
  -
tags:
  -
cover:
  # Put the image in this post's images/ folder. 1280x720 or larger works best.
  image: images/
  alt: ""
---

<!-- Callouts: {{< callout type="tip" >}}Text{{< /callout >}}  (note | tip | warning | danger) -->
