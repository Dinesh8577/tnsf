/** Main navigation and footer links, copied from the live site (same labels, order and nesting). */
export type MenuItem = { label: string; href: string; children?: MenuItem[] };

export const MAIN_MENU: MenuItem[] = [
  {
    "label": "Home",
    "href": "/"
  },
  {
    "label": "About Us",
    "href": "/aboutus/",
    "children": [
      {
        "label": "SubCommittees",
        "href": "#",
        "children": [
          {
            "label": "Education",
            "href": "/education/"
          },
          {
            "label": "Environment",
            "href": "/environment/"
          },
          {
            "label": "Science Communication",
            "href": "/science-communication/",
            "children": [
              {
                "label": "YOUTH FOR SCIENCE",
                "href": "/youth-for-science/"
              }
            ]
          },
          {
            "label": "Samam",
            "href": "/samam/",
            "children": [
              {
                "label": "HEALTH",
                "href": "/health/"
              }
            ]
          },
          {
            "label": "Science Publications",
            "href": "/science-publications/"
          }
        ]
      },
      {
        "label": "State Office Bearers",
        "href": "/state-office-bearers/"
      },
      {
        "label": "State Executive Committee",
        "href": "/state-executive-committee/"
      },
      {
        "label": "DISTRICT SECRETARIES",
        "href": "/district-secretaries/"
      },
      {
        "label": "ARIVOLI IYAKKAM",
        "href": "/about-tamilnadu-science-forum/"
      }
    ]
  },
  {
    "label": "Magazines – Subscriptions",
    "href": "/magazines-subscriptions/",
    "children": [
      {
        "label": "Thulir",
        "href": "/product-category/thulir/"
      },
      {
        "label": "Jantar mantar",
        "href": "/product-category/jantar-mantar/"
      },
      {
        "label": "Vignana Siragu",
        "href": "/product-category/vignana-siragu/"
      },
      {
        "label": "Arivu Thenral",
        "href": "/product-category/arivu-thenral/"
      },
      {
        "label": "Puthu Vizhuthu",
        "href": "/puthu-vizhuthu/"
      },
      {
        "label": "Kuzhanthaikal Thulir",
        "href": "/product-category/kuzhanthaikal-thulir/"
      }
    ]
  },
  {
    "label": "Publications",
    "href": "/publications/",
    "children": [
      {
        "label": "Astronomy",
        "href": "/product-category/astronomy/"
      },
      {
        "label": "Science",
        "href": "/product-category/science/"
      },
      {
        "label": "Education",
        "href": "/product-category/education/"
      },
      {
        "label": "History",
        "href": "/product-category/history/"
      },
      {
        "label": "Kids story",
        "href": "/product-category/kids-story/"
      }
    ]
  },
  {
    "label": "Activities",
    "href": "#",
    "children": [
      {
        "label": "Children’s Science Congress",
        "href": "/childrens-science-congress/"
      },
      {
        "label": "Thulir Talent Test",
        "href": "/thulir-talent-test/"
      },
      {
        "label": "Thulir / Jantar Mantar Quiz",
        "href": "/thulir-jantar-mantar-quiz/"
      },
      {
        "label": "Media News",
        "href": "/media-news/"
      },
      {
        "label": "Photos",
        "href": "/photos/"
      },
      {
        "label": "Others",
        "href": "/others/"
      }
    ]
  },
  {
    "label": "Articles",
    "href": "#",
    "children": [
      {
        "label": "PDF BOOKS",
        "href": "/pdf-books/"
      },
      {
        "label": "Special Articles",
        "href": "/special-articles/"
      },
      {
        "label": "Program Resource Papers",
        "href": "/program-resource-papers/"
      }
    ]
  },
  {
    "label": "Contact",
    "href": "/contact/"
  }
];

export const FOOTER_MENU: MenuItem[] = [
  {
    "label": "Home",
    "href": "/"
  },
  {
    "label": "Magazines – Subscriptions",
    "href": "/magazines-subscriptions/"
  },
  {
    "label": "Publications",
    "href": "/publications/"
  },
  {
    "label": "Contact",
    "href": "/contact/"
  }
];
