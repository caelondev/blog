---
title: "Giving Iglot its own home"
date: "2026-12-16"
excerpt: "maintaining two versions of the same documentation was getting tiring, so i finally decided to give iglot a proper documentation site."
tags: ["iglot", "programming-languages", "docs"]
---

soo... the [blog post](/posts/intro-to-iglot-programming-language) that serves as a detailed tutorial for [iglot](https://codeberg.org/caelondev/iglot) has been really quiet for the past few weeks.

it wasn't because the language stopped updating. matter of fact, i've made quite a lot of progress on the language since then. and that includes giving it [its own website](https://caelondev.codeberg.page/iglot-docs).

the thing is, i've been maintaining two separate versions of the documentation: `tour.md` inside the compiler repository, and the blog post that acts as the language tutorial.

and honestly, it started getting tiring.

whenever i changed something in the language, i'd have to consider whether the documentation needed an update too. sometimes the syntax changed, sometimes a feature was added, and sometimes the examples were no longer accurate.

maintaining both meant having to keep them in sync. and that's not something i particularly wanted to keep doing.

## so, why a separate website?

i wanted something dedicated to documenting iglot. not just a markdown file sitting inside the compiler repository, and not a blog post that would eventually become outdated.

i wanted a proper place where the language's syntax, features, examples, and other information could live together.

so i made the [documentation site](https://caelondev.codeberg.page/iglot-docs).

it uses [hugo](https://gohugo.io/), a static site generator. this means the website is generated ahead of time instead of requiring a server to dynamically generate pages for every request.

it's also pretty convenient for what i need. most of the content is just documentation, so i don't really need anything complicated behind it.

just write the content, generate the site, and publish it.

## what happens to the old tutorial?

the old [introductory blog post](/posts/intro-to-iglot-programming-language) isn't necessarily useless. it still serves as an introduction to the project and explains some of the ideas behind the language.

but for actual language documentation, the new website is going to be the place to look.

i'd rather have one place to maintain and improve than keep updating multiple copies of the same information.

this also gives me more room to organize things as iglot grows. adding new language features is already enough work, and i don't want documentation maintenance to become another unnecessary headache.

## what's next?

well, iglot is still very much a work in progress.

i'm still working on the compiler, its type system, the register-based virtual machine, and other parts of the language. things will probably change quite a bit before the language reaches a more stable state.

the documentation will change alongside it.

for now, i'll be using the new website as the main place for iglot's documentation. i'll keep improving it as the language evolves, and hopefully it'll make things easier for anyone interested in trying the language or following its development.

you can check it out here:

**[iglot documentation](https://caelondev.codeberg.page/iglot-docs)**

and as always, the compiler repository is here:

**[caelondev/iglot](https://codeberg.org/caelondev/iglot)**

that's pretty much it. one less thing to maintain, and one more thing for iglot.
