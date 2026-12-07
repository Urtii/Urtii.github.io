---
layout: default
title: Publications
permalink: /publications/
---

<div class="container page-container publications-section">

  <header class="page-header">
    <h1 class="page-title">Publications</h1>
    <p class="page-subtitle">
      See also:
      {% if site.author.google_scholar and site.author.google_scholar != "" %}
      <a href="https://scholar.google.com/citations?user={{ site.author.google_scholar }}"
         target="_blank" rel="noopener">Google Scholar</a>&ensp;&middot;&ensp;
      {% endif %}
      {% if site.author.orcid and site.author.orcid != "" %}
      <a href="https://orcid.org/{{ site.author.orcid }}"
         target="_blank" rel="noopener">ORCID</a>
      {% endif %}
    </p>
  </header>

  <div class="pub-filter" role="group" aria-label="Filter publications by type">
    <label class="pub-filter__option">
      <input type="checkbox" class="pub-filter__checkbox" value="journal" checked>
      Journal Articles
    </label>
    <label class="pub-filter__option">
      <input type="checkbox" class="pub-filter__checkbox" value="conference" checked>
      Conference Papers
    </label>
    <label class="pub-filter__option">
      <input type="checkbox" class="pub-filter__checkbox" value="preprint" checked>
      Preprints
    </label>
    <label class="pub-filter__option">
      <input type="checkbox" class="pub-filter__checkbox" value="abstract">
      Abstracts
    </label>
    <label class="pub-filter__option">
      <input type="checkbox" class="pub-filter__checkbox" value="poster">
      Posters
    </label>
  </div>

  {% comment %}
    Group publications by year (descending) using the `year` field.
    Within each year, entries are bucketed by `type` in a fixed priority
    order (thesis > journal > conference > preprint > abstract > poster),
    and within each bucket ordered by `author_position` ascending (first
    author first). Entries that share an author_position keep the order they
    have in _data/publications.yml; entries with no author_position come
    last in their bucket. The entries themselves are never run through
    Liquid's `sort` (it is not stable), only the list of years and the list
    of positions are, so the order is the same on every build.
    No custom plugins needed — pure Liquid.

    Each card carries data-type="{{ pub.type }}" so the filter checkboxes
    above can show/hide it client-side. Items with type: thesis are exempt
    from filtering (see main.js) and always show.
  {% endcomment %}

  {% assign years = site.data.publications | map: "year" | uniq | sort | reverse %}
  {% assign type_priority = "thesis,journal,conference,preprint,abstract,poster" | split: "," %}

  {% for year in years %}
  <div class="pub-year-group">
    <h2 class="pub-year-heading">{{ year }}</h2>

    <ul class="pub-list" role="list">
      {% assign year_pubs = site.data.publications | where: "year", year %}
      {% for pub_type in type_priority %}
        {% assign type_pubs = year_pubs | where: "type", pub_type %}
        {% assign ranked_pubs = type_pubs | where_exp: "p", "p.author_position" %}
        {% assign unranked_pubs = type_pubs | where_exp: "p", "p.author_position == nil" %}
        {% assign positions = ranked_pubs | map: "author_position" | uniq | sort %}
        {% for position in positions %}
          {% assign position_pubs = ranked_pubs | where: "author_position", position %}
          {% for pub in position_pubs %}
            {% include publication.html pub=pub %}
          {% endfor %}
        {% endfor %}
        {% for pub in unranked_pubs %}
          {% include publication.html pub=pub %}
        {% endfor %}
      {% endfor %}
    </ul>
  </div>
  {% endfor %}

</div>
