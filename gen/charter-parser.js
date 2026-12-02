/* ============================================================================
 * Fichier : gen/charter-parser.js
 * Rôle    : Normalise la charte graphique et détecte les textes modèles.
 * ============================================================================ */

(function (global) {
  'use strict';

  /** Charte graphique par défaut si aucune charte n'est fournie en entrée. */
  const DEFAULT_CHARTER = {
    project: {
      name: 'Mon Projet Éducatif',
      audience: 'Visiteurs et élèves',
      values: 'Nature · Découverte · Partage',
      description: 'Site statique généré automatiquement à partir des travaux.'
    },
    colors: {
      primary: '#327845',
      secondary: '#8C5C32',
      text: '#253D2C',
      background: '#FFFFFF',
      surface: '#F3F4F4'
    },
    typography: {
      heading: { family: 'Apple Chancery', weight: 700, sizePx: 32 },
      body: { family: 'Bodoni', weight: 400, sizePx: 16 }
    },
    layout: { spacingPx: 24, radiusPx: 12 },
    logo: { variants: { primary: null, light: null, dark: null } },
    example: {}
  };

  /**
   * Extrait et normalise une charte graphique depuis un JSON standalone ou NewStoryMaps.
   * @param {Object} raw - Objet JSON brut.
   * @returns {Object|null} Charte normalisée ou null si aucune information trouvée.
   */
  function extractCharterFields(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const src = raw.graphicCharter ? raw.graphicCharter : raw;
    if (!src.colors && !src.themeTokens && !src.typography && !src.project) return null;

    const c = src.colors || {};
    const t = src.themeTokens || {};
    return {
      project: {
        name: src.project?.name || raw.hero?.title || raw.title || DEFAULT_CHARTER.project.name,
        audience: src.project?.audience || DEFAULT_CHARTER.project.audience,
        values: src.project?.values || DEFAULT_CHARTER.project.values,
        description: src.project?.description || raw.subtitle || DEFAULT_CHARTER.project.description
      },
      colors: {
        primary: c.primary || t.primaryColor || raw.brand?.primaryColor || DEFAULT_CHARTER.colors.primary,
        secondary: c.secondary || t.secondaryColor || raw.brand?.secondaryColor || DEFAULT_CHARTER.colors.secondary,
        text: c.text || t.textColor || DEFAULT_CHARTER.colors.text,
        background: c.background || t.pageBackground || DEFAULT_CHARTER.colors.background,
        surface: c.surface || t.surfaceBackground || DEFAULT_CHARTER.colors.surface
      },
      typography: {
        heading: {
          family: src.typography?.heading?.family || t.headingFont || raw.brand?.fontTitle || DEFAULT_CHARTER.typography.heading.family,
          weight: src.typography?.heading?.weight || 700,
          sizePx: src.typography?.heading?.sizePx || t.titleSizePx || 32
        },
        body: {
          family: src.typography?.body?.family || t.bodyFont || raw.brand?.fontBody || DEFAULT_CHARTER.typography.body.family,
          weight: src.typography?.body?.weight || 400,
          sizePx: src.typography?.body?.sizePx || t.bodySizePx || 16
        }
      },
      layout: {
        spacingPx: src.layout?.spacingPx || 24,
        radiusPx: src.layout?.radiusPx || t.radiusPx || 12
      },
      logo: src.logo || { variants: { primary: raw.brand?.logo || null, light: null, dark: null } },
      imagery: src.imagery || {},
      example: src.example || {}
    };
  }

  /**
   * Construit l'ensemble des phrases modèles de charte à filtrer des articles.
   * @param {Object|null} charter - Charte normalisée.
   * @returns {Set<string>} Ensemble normalisé en minuscules.
   */
  function buildBoilerplateSet(charter) {
    const set = new Set();
    const candidates = [
      charter?.example?.title,
      charter?.example?.description,
      charter?.imagery?.guidelines,
      charter?.project?.values,
      charter?.project?.description
    ];
    for (const s of candidates) {
      if (s && typeof s === 'string') set.add(s.trim().toLowerCase());
    }
    if (charter?.example?.title && charter?.project?.values) {
      set.add((charter.example.title + '\n\n' + charter.project.values).trim().toLowerCase());
    }
    return set;
  }

  /**
   * Indique si un bloc texte provient d'un texte exemple résiduel de la charte.
   * @param {string} text - Contenu textuel du bloc.
   * @param {Set<string>} boilerSet - Phrases modèles à exclure.
   * @returns {boolean} True si le texte doit être écarté.
   */
  function isLikelyBoilerplate(text, boilerSet) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!clean) return true;
    for (const b of boilerSet) {
      const nb = b.replace(/\s+/g, ' ').trim();
      if (nb && (clean === nb || (clean.length < 180 && clean.includes(nb)))) return true;
    }
    return false;
  }

  global.GenCharterParser = {
    DEFAULT_CHARTER,
    extractCharterFields,
    buildBoilerplateSet,
    isLikelyBoilerplate
  };
})(window);
