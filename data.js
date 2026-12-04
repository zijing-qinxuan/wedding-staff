/* 公開備用資料。基於已發布的第 68 版及已確認的安排，不含草稿或私人欄位。 */
const weddingData = {
  "sections": {},
  "weddingInfo": {
    "couple": "子靖＆勤萱",
    "title": "婚禮工作指南",
    "date": "2026 年 12 月 26 日",
    "dateShort": "2026.12.26",
    "weekday": "星期六",
    "message": "謝謝大家協助我們完成這重要的一天。",
    "ceremonyVenue": "王國聚會所",
    "ceremonyAddress": "新竹縣竹東鎮長春路三段 376 號 2 樓",
    "receptionVenue": "晶宴會館－御豐館",
    "receptionHall": "星辰劇場"
  },
  "keyTimes": [
    {
      "time": "09:30",
      "label": "工作人員抵達",
      "scheduleId": "staff-arrival"
    },
    {
      "time": "14:30",
      "label": "婚禮正式開始",
      "scheduleId": "ceremony-start"
    },
    {
      "time": "16:20",
      "label": "新人離場",
      "scheduleId": "couple-leave"
    },
    {
      "time": "17:15",
      "label": "撤場完成",
      "scheduleId": "cleanup-complete"
    }
  ],
  "schedule": [
    {
      "id": "wedding-day",
      "date": "12 月 26 日",
      "title": "婚禮當日",
      "events": [
        {
          "id": "couple-chairs-early",
          "time": "09:00",
          "title": "新人先行排列椅子",
          "summary": "新人先行處理椅子排列。",
          "status": "confirmed",
          "work": [
            {
              "id": "couple-chairs-early-work",
              "text": "先行處理椅子排列。",
              "teamId": "chairs-stage",
              "memberIds": [
                "groom",
                "qin-xuan"
              ]
            }
          ]
        },
        {
          "id": "staff-arrival",
          "time": "09:30–10:00",
          "title": "工作人員陸續抵達",
          "summary": "招待員 09:30 抵達即可，各組抵達後開始準備。",
          "details": [
            "領取工作胸章。",
            "簡單清潔環境。",
            "協助椅子排列。",
            "按照組別開始布置。"
          ],
          "status": "confirmed",
          "overviewTitle": "工作人員抵達",
          "featured": true
        },
        {
          "id": "setup-start",
          "time": "10:00 起",
          "title": "場地布置與設備架設",
          "summary": "聚會所、集會所及走廊同步進行。",
          "status": "confirmed",
          "overviewTitle": "場地布置及設備設置"
        },
        {
          "id": "rehearsal",
          "time": "10:30 前",
          "title": "完成進場彩排與直播測試",
          "summary": "需在新娘化妝前完成，不必等待所有裝飾。",
          "note": "10:00–10:20 為建議時段，盡量提早。",
          "status": "tentative",
          "overviewTitle": "進場彩排及影音測試",
          "guideTeamIds": [
            "av"
          ]
        },
        {
          "id": "makeup",
          "time": "11:30",
          "title": "新娘開始化妝",
          "summary": "新秘助手同步協助兩位媽媽化妝。",
          "status": "confirmed",
          "overviewHidden": false,
          "guideTeamIds": [
            "bridal-aid"
          ]
        },
        {
          "id": "lunch-pickup",
          "time": "午餐前",
          "title": "午餐準備",
          "summary": "由新人安排取餐。",
          "status": "confirmed",
          "overviewHidden": true,
          "work": [
            {
              "id": "lunch-groom-coordination",
              "text": "負責訂餐，當天委託一位招待員取餐。",
              "leaderId": "groom",
              "phase": "上午｜訂餐及取餐"
            }
          ]
        },
        {
          "id": "lunch",
          "time": "12:00–12:30",
          "title": "吃中餐",
          "summary": "便當抵達後，全體工作人員一起用餐；時間保持彈性。",
          "status": "confirmed",
          "overviewTitle": "工作人員午餐"
        },
        {
          "id": "final-check",
          "time": "13:00 起",
          "title": "各組最後確認",
          "summary": "檢查場地、影音、招待工作及婚禮用品，完成就位。",
          "status": "confirmed",
          "overviewHidden": true,
          "guideTeamIds": [
            "hall-a-ushers",
            "av"
          ]
        },
        {
          "id": "guest-entry",
          "time": "13:30",
          "title": "現場賓客開始入場",
          "summary": "花果空間送達甜點，甜點組接收並開放甜點與飲料。",
          "status": "confirmed",
          "overviewTitle": "賓客入場、甜點開放"
        },
        {
          "id": "usher-gift-referral",
          "time": "13:30",
          "title": "招待組共同工作｜禮物引導",
          "summary": "如賓客有禮物要交給新人，請引導賓客前往聚會所後方的詢問處。",
          "status": "confirmed",
          "overviewHidden": true,
          "guideTeamIds": [
            "hall-a-ushers",
            "hall-b-ushers",
            "downstairs-ushers"
          ]
        },
        {
          "id": "backdrop-start",
          "time": "13:30",
          "title": "背板拍照服務開始",
          "summary": "集會所開始提供背板拍照。",
          "status": "confirmed",
          "overviewHidden": false
        },
        {
          "id": "hall-b-projection-deadline",
          "time": "13:30",
          "title": "第二會場投影架設完成期限",
          "summary": "此期限適用於第二會場投影設備架設及測試。",
          "status": "confirmed",
          "work": [
            {
              "id": "flow-hall-b-projection-confirmation",
              "workId": "hall-b-projection-confirmation"
            }
          ]
        },
        {
          "id": "zoom-open",
          "time": "14:00",
          "title": "Zoom 開放",
          "summary": "新娘預計完成化妝及用餐；Zoom 持續播放婚紗輪播。",
          "status": "confirmed",
          "featured": true
        },
        {
          "id": "ceremony-start",
          "time": "14:30",
          "title": "婚禮正式開始",
          "summary": "依正式婚禮節目順序進行。",
          "status": "confirmed",
          "featured": true
        },
        {
          "id": "ceremony-wedding-prayer",
          "time": "禱告時",
          "title": "證婚禱告",
          "summary": "由新娘爸爸禱告，新人站立。",
          "status": "confirmed",
          "overviewHidden": true,
          "work": [
            {
              "id": "ceremony-prayer-owner",
              "text": "帶領證婚禱告，新人站立。",
              "leaderId": "bride-father",
              "phase": "禱告"
            }
          ]
        },
        {
          "id": "ceremony-target",
          "time": "15:15–15:20",
          "title": "婚禮節目目標結束",
          "summary": "目標於此時交接大合照主持人，實際時間以現場為準。",
          "status": "tentative",
          "overviewTitle": "預計開始大合照"
        },
        {
          "id": "after-ceremony",
          "time": "婚禮節目後",
          "title": "大合照與自由活動",
          "summary": "大合照場地轉換請見聚會所招待組。集會所的甜點、背板拍照及照片列印依各自時段進行。",
          "details": [
            "集會所背板附近椅子撤除。",
            "賓客不必等待新人即可先在背板區拍照。"
          ],
          "status": "confirmed",
          "overviewHidden": true,
          "work": [
            {
              "id": "flow-group-photo-coordination",
              "workId": "group-photo-coordination"
            },
            {
              "id": "flow-group-photo-changeover",
              "workId": "group-photo-changeover"
            },
            {
              "id": "flow-group-photo-host-work",
              "workId": "group-photo-host-work"
            },
            {
              "id": "flow-ceremony-online-films",
              "workId": "ceremony-online-films"
            }
          ]
        },
        {
          "id": "backdrop-stop",
          "time": "16:00",
          "title": "背板停止拍照",
          "summary": "停止拍照後，直接開始收拾印表機、攝影燈具及背板。",
          "status": "confirmed",
          "work": [
            {
              "id": "flow-backdrop-clear",
              "workId": "backdrop-clear"
            },
            {
              "id": "flow-backdrop-printer-clear",
              "workId": "backdrop-printer-clear"
            },
            {
              "id": "flow-backdrop-light-clear",
              "workId": "backdrop-light-clear"
            }
          ]
        },
        {
          "id": "couple-leave",
          "time": "16:20",
          "title": "新人離開聚會所",
          "summary": "後續由各區負責人與工作人員處理。",
          "status": "confirmed",
          "overviewTitle": "新人離開聚會所",
          "overviewHidden": false,
          "reception": true,
          "work": [
            {
              "id": "couple-leave-work-1",
              "text": "子靖、勤萱離開證婚會場。",
              "teamId": "banquet-couple-team",
              "place": "王國聚會所"
            },
            {
              "id": "couple-leave-work-2",
              "text": "由新娘爸爸負責新人交通。",
              "teamId": "banquet-transport-team",
              "place": "王國聚會所"
            }
          ],
          "featured": true
        },
        {
          "id": "ceremony-photo-departure",
          "time": "16:20",
          "title": "信恩離開聚會所",
          "summary": "信恩前往晶宴會館。",
          "status": "confirmed",
          "overviewHidden": false,
          "reception": true,
          "work": [
            {
              "id": "ceremony-photo-departure-work",
              "text": "前往晶宴會館，配合婚宴走位彩排。",
              "teamId": "banquet-photo-team",
              "memberIds": [
                "xin-en"
              ],
              "place": "王國聚會所"
            }
          ]
        },
        {
          "id": "banquet-pack-deadline",
          "time": "16:30 前",
          "title": "婚宴照片及小物完成打包",
          "summary": "指定婚宴照片及小物交由先遣人員攜帶。",
          "status": "confirmed",
          "work": [
            {
              "id": "flow-photo-table-pack",
              "workId": "photo-table-pack"
            }
          ]
        },
        {
          "id": "banquet-advance-departure",
          "time": "16:30",
          "title": "婚宴工作人員離開聚會所",
          "summary": "婚宴工作人員前往晶宴會館。",
          "status": "confirmed",
          "overviewTitle": "婚宴工作人員離場",
          "overviewHidden": false,
          "reception": true,
          "work": [
            {
              "id": "banquet-advance-departure-work-1",
              "text": "前往晶宴會館，抵達後依婚宴流程分工。",
              "teamId": "banquet-advance-team",
              "place": "王國聚會所"
            }
          ]
        },
        {
          "id": "backdrop-deadline",
          "time": "16:30 前",
          "title": "背板撤收完成",
          "summary": "拍照背板須於此時間前完成撤收。",
          "status": "confirmed",
          "work": [
            {
              "id": "flow-backdrop-clear-check",
              "workId": "backdrop-clear-check"
            }
          ]
        },
        {
          "id": "banquet-rehearsal",
          "time": "16:45",
          "title": "新人抵達晶宴及走位彩排",
          "summary": "新人抵達晶宴及走位彩排。",
          "status": "tentative",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-rehearsal-work-1",
              "text": "子靖、勤萱預計抵達晶宴，確認進場動線並彩排兩人一同進場。",
              "teamId": "banquet-couple-team"
            },
            {
              "id": "banquet-rehearsal-work-2",
              "text": "預計送新人抵達晶宴。",
              "teamId": "banquet-transport-team"
            },
            {
              "id": "banquet-rehearsal-work-3",
              "text": "配合新人及會館人員確認進場動線、進行走位彩排。",
              "teamId": "banquet-photo-team"
            },
            {
              "id": "banquet-rehearsal-work-4",
              "text": "配合新人與攝影師進行走位彩排。",
              "teamId": "banquet-av-team"
            }
          ]
        },
        {
          "id": "reception-arrival",
          "time": "17:00",
          "title": "婚宴工作人員抵達",
          "summary": "婚宴工作人員抵達。",
          "status": "confirmed",
          "overviewTitle": "婚宴工作人員抵達",
          "overviewHidden": false,
          "reception": true,
          "work": [
            {
              "id": "reception-arrival-work-1",
              "text": "確認場地配置，布置照片、婚宴小物及迎賓桌。確認招待區、詢問處及賓客動線，於賓客入場前完成準備並前往各自崗位。",
              "teamId": "banquet-advance-team"
            },
            {
              "id": "reception-arrival-work-2",
              "text": "確認婚宴場地與各項布置進度。",
              "teamId": "banquet-lead-team"
            },
            {
              "id": "reception-arrival-work-3",
              "text": "協助迎賓桌及詢問處布置。",
              "teamId": "banquet-gifts-team"
            }
          ]
        },
        {
          "id": "cleanup-complete",
          "time": "17:15",
          "title": "全部撤收、整理及復原完成",
          "summary": "A 場地、B 場地及走廊完成撤收與復原。指定暫存物品妥善收納後，可留在集會所。",
          "status": "confirmed",
          "overviewTitle": "全部撤場完成",
          "work": [
            {
              "id": "flow-dessert-clear",
              "workId": "dessert-clear"
            },
            {
              "id": "flow-photo-table-clear",
              "workId": "photo-table-clear"
            }
          ],
          "featured": true
        },
        {
          "id": "staff-leave",
          "time": "17:20",
          "title": "剩餘工作人員最晚離場",
          "summary": "已指定前往婚宴會場的人員可提早離開。",
          "status": "confirmed",
          "overviewTitle": "工作人員最晚離場"
        },
        {
          "id": "banquet-guest-entry",
          "time": "17:30",
          "title": "婚宴賓客入場",
          "summary": "開放賓客入場，晶宴會館先提供冷盤。",
          "status": "confirmed",
          "overviewHidden": false,
          "reception": true,
          "work": [
            {
              "id": "banquet-guest-entry-work-1",
              "text": "接待賓客，協助桌次查詢及座位引導。引導送禮賓客前往詢問處，掌握入席情況並配合總負責人安排。",
              "teamId": "banquet-ushers-team"
            },
            {
              "id": "banquet-guest-entry-work-2",
              "text": "回答賓客問題，接收並妥善保管禮物（若還有人想要給禮物）",
              "teamId": "banquet-gifts-team"
            }
          ]
        },
        {
          "id": "reception-start",
          "time": "18:00",
          "title": "新人進場",
          "summary": "新人進場。",
          "status": "tentative",
          "overviewTitle": "婚宴開始",
          "overviewHidden": false,
          "reception": true,
          "work": [
            {
              "id": "reception-start-work-1",
              "text": "配合恩生與晶宴確認賓客入席及節目進度。約八成賓客入席後即可開始，實際時間依入席情況調整。",
              "teamId": "banquet-host-team"
            },
            {
              "id": "reception-start-work-2",
              "text": "新人進場時維持通道暢通。",
              "teamId": "banquet-ushers-team"
            },
            {
              "id": "reception-start-work-4",
              "text": "子靖、勤萱一同進場。",
              "teamId": "banquet-couple-team"
            },
            {
              "id": "reception-start-work-5",
              "text": "紀錄新人進場。",
              "teamId": "banquet-photo-team"
            },
            {
              "id": "reception-start-work-3",
              "text": "播放新人進場音樂。",
              "teamId": "banquet-av-team"
            }
          ]
        },
        {
          "id": "banquet-prayer",
          "time": "18:10",
          "title": "用餐禱告",
          "summary": "禱告後正式出菜。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-prayer-work-1",
              "text": "帶領用餐禱告，禱告後正式出菜。",
              "teamId": "banquet-prayer-team"
            },
            {
              "id": "banquet-prayer-work-2",
              "text": "銜接新人進場與用餐禱告。",
              "teamId": "banquet-host-team"
            }
          ]
        },
        {
          "id": "banquet-dinner-loop",
          "time": "用餐期間",
          "title": "影片輪播",
          "summary": "影片輪播。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-dinner-loop-work-1",
              "text": "用餐期間播放輪播影片，依正式節目進度切換或暫停。",
              "teamId": "banquet-av-team"
            }
          ]
        },
        {
          "id": "banquet-growth-film",
          "time": "18:25",
          "title": "成長影片",
          "summary": "成長影片。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-growth-film-work-1",
              "text": "上台介紹成長影片。",
              "teamId": "banquet-host-team"
            },
            {
              "id": "banquet-growth-film-work-2",
              "text": "主持人介紹後播放成長影片。",
              "teamId": "banquet-av-team"
            }
          ]
        },
        {
          "id": "banquet-couple-speech",
          "time": "18:35",
          "title": "新人上台致詞",
          "summary": "新人上台致詞。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-couple-speech-work-1",
              "text": "子靖、勤萱上台致詞。",
              "teamId": "banquet-couple-team"
            },
            {
              "id": "banquet-couple-speech-work-2",
              "text": "銜接新人致詞。",
              "teamId": "banquet-host-team"
            },
            {
              "id": "banquet-couple-speech-work-3",
              "text": "紀錄新人致詞。",
              "teamId": "banquet-photo-team"
            }
          ]
        },
        {
          "id": "banquet-games",
          "time": "18:45–19:05",
          "title": "婚宴活動／遊戲",
          "summary": "婚宴活動／遊戲。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-games-work-1",
              "text": "將節目交由遊戲主持人。",
              "teamId": "banquet-host-team"
            },
            {
              "id": "banquet-games-work-2",
              "text": "主持約 20 分鐘的遊戲，務必在列出的時段內結束。整理道具後將流程交回婚宴主持人。",
              "teamId": "banquet-games-team"
            },
            {
              "id": "banquet-games-work-3",
              "text": "紀錄遊戲與賓客互動。",
              "teamId": "banquet-photo-team"
            }
          ]
        },
        {
          "id": "banquet-table-photos",
          "time": "19:10",
          "title": "逐桌拍照互動",
          "summary": "逐桌拍照互動。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-table-photos-work-1",
              "text": "新人逐桌與賓客拍照及互動。",
              "teamId": "banquet-couple-team"
            },
            {
              "id": "banquet-table-photos-work-2",
              "text": "配合新人逐桌拍照、紀錄賓客互動。",
              "teamId": "banquet-photo-team"
            }
          ]
        },
        {
          "id": "banquet-dance",
          "time": "19:40–20:00",
          "title": "舞蹈表演",
          "summary": "舞蹈表演。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-dance-work-1",
              "text": "介紹 2266 舞團。",
              "teamId": "banquet-host-team"
            },
            {
              "id": "banquet-dance-work-2",
              "text": "配合主持人介紹進行舞蹈表演，預計表演 20 分鐘。",
              "teamId": "banquet-dance-team"
            },
            {
              "id": "banquet-dance-work-3",
              "text": "紀錄舞蹈表演。",
              "teamId": "banquet-photo-team"
            }
          ]
        },
        {
          "id": "banquet-flex",
          "time": "20:00–20:30",
          "title": "用餐及自由交流",
          "summary": "建議保留為用餐、自由交流及節目延遲緩衝。",
          "status": "tentative",
          "overviewHidden": true,
          "reception": true
        },
        {
          "id": "send-off",
          "time": "約 20:30",
          "title": "新人送客",
          "summary": "新人送客。",
          "status": "tentative",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "send-off-work-1",
              "text": "新人送客，送客小物放置於迎賓桌。",
              "teamId": "banquet-couple-team"
            }
          ]
        },
        {
          "id": "banquet-pack-up",
          "time": "送客結束後",
          "title": "婚宴物資收拾及撤場",
          "summary": "婚宴物資收拾及撤場。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-pack-up-work-1",
              "text": "婚宴收到的禮物留給新人。",
              "teamId": "banquet-gifts-team"
            },
            {
              "id": "banquet-pack-up-work-2",
              "text": "整理婚宴物資、收到的禮物及個人物品。",
              "teamId": "banquet-couple-team"
            }
          ]
        },
        {
          "id": "banquet-hall-close",
          "time": "21:30",
          "title": "婚宴會場最晚使用期限",
          "summary": "婚宴會場最晚使用期限。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-hall-close-work-1",
              "text": "完成婚宴會場收拾。",
              "teamId": "banquet-couple-team"
            }
          ]
        },
        {
          "id": "banquet-room-close",
          "time": "21:50",
          "title": "休息室最晚使用期限",
          "summary": "休息室最晚使用期限。",
          "status": "confirmed",
          "overviewHidden": true,
          "reception": true,
          "work": [
            {
              "id": "banquet-room-close-work-1",
              "text": "完成休息室物品整理。",
              "teamId": "banquet-couple-team"
            }
          ]
        }
      ]
    },
    {
      "id": "day-after",
      "date": "2026 年 12 月 27 日（星期日）",
      "title": "婚禮隔天",
      "events": [
        {
          "id": "stored-items-pickup",
          "time": "早上",
          "title": "新人取回暫存物品",
          "summary": "由子靖、新娘自行前往集會所取回指定暫存物品。",
          "status": "confirmed",
          "overviewHidden": true
        }
      ]
    }
  ],
  "management": [
    {
      "role": "婚禮現場總招待",
      "personId": "guang-zhong",
      "duties": [
        "整體婚禮現場協調與主要問題處理窗口。",
        "掌握準備及撤場進度，與育麟、仕晏協調。",
        "負責 A 場地及走廊撤場確認。",
        "統籌拍照背板架設及撤收。"
      ],
      "note": ""
    },
    {
      "role": "招待組負責人",
      "personId": "zhu-yu-lin",
      "duties": [
        "協調所有招待員。",
        "視情況安排機動支援。",
        "與光中、仕晏保持聯繫。",
        "確認各區招待員都知道聚會所後方詢問處的位置，以及提供資訊、接收禮物的職責。"
      ]
    },
    {
      "role": "B 場地場控",
      "personId": "shi-yan",
      "duties": [
        "協調第二會場（集會所）運作。",
        "協調甜點、背板區活動並處理現場問題。",
        "負責 B 場地撤場及復原確認。"
      ]
    }
  ],
  "assignments": [
    {
      "personId": "a-jie",
      "from": "集會所招待",
      "trigger": "新娘進場",
      "to": "手機直播機位 A",
      "returnTo": "拍攝預計約兩分鐘，於集會所入口往內拍攝。拍攝完成後回到招待崗位"
    },
    {
      "personId": "zhen-hong",
      "from": "聚會所招待",
      "trigger": "新娘進場",
      "to": "手機直播機位 B",
      "returnTo": "拍攝預計約兩分鐘，於聚會所大門口往集會所方向拍攝，拍攝完成後回到聚會所招待崗位"
    },
    {
      "personId": "meng-xuan",
      "from": "甜點組",
      "trigger": "照片列印服務開始",
      "to": "照片列印",
      "returnTo": "結束後依現場安排支援"
    },
    {
      "personId": "bi-fang",
      "from": "相片桌／花藝支援",
      "trigger": "正式婚禮開始前",
      "to": "婚禮手語傳譯",
      "returnTo": "傳譯完成後，依下午撤場安排負責相片桌收尾"
    }
  ],
  "teams": [
    {
      "id": "hall-a-ushers",
      "name": "聚會所招待組",
      "leaderId": "chen-zhen",
      "memberIds": [
        "chen-zhen",
        "zhen-hong",
        "zhi-peng",
        "zhe-yuan"
      ],
      "supportIds": [],
      "candidateIds": [],
      "status": "confirmed",
      "indexHidden": false,
      "periods": [
        {
          "label": "上午準備",
          "items": [
            "協助聚會所椅子搬運及排列。",
            "協助需要人力的場地布置。",
            {
              "id": "hall-a-advance-coverage",
              "text": "提前掌握哲元於婚宴先遣離場時間離開的人力安排。",
              "leaderId": "chen-zhen"
            }
          ]
        },
        {
          "label": "賓客入場",
          "scheduleId": "guest-entry",
          "items": [
            "引導入座，優先安排親屬及聾人保留座位。",
            "維持走道、入口暢通並協助需特別照顧的賓客。",
            "座位不足時引導至集會所。"
          ]
        },
        {
          "label": "婚誓前",
          "items": [
            {
              "id": "vow-chair-removal",
              "text": "婚誓前協助移除新人座椅，讓新人於原地站立進行婚誓。座椅移至男廁旁的區域。"
            }
          ]
        },
        {
          "label": "節目結束後｜大合照場地整理",
          "items": [
            "攝影師友蕾架設持續燈及閃燈，需要人力協助"
          ]
        },
        {
          "label": "節目結束後｜大合照場地轉換",
          "items": [
            {
              "id": "group-photo-changeover",
              "text": "引導前三排賓客移動，為親屬及有需要的賓客安排等候座位。撤除前三排椅子，移走講桌、譜架、花藝等講台物品，確認講台及前方拍照空間完全清空。配合攝影師及合照主持人完成場地準備，維持賓客通行動線。",
              "detailManaged": true
            },
            {
              "id": "group-photo-coordination",
              "text": "協調聚會所招待員完成大合照場地轉換。",
              "leaderId": "chen-zhen",
              "detailManaged": true
            }
          ]
        },
        {
          "label": "大合照後",
          "items": [
            "配合 A 場地撤場及復原。已安排婚宴先遣的人員協助至先遣離場時間。"
          ]
        }
      ],
      "notes": []
    },
    {
      "id": "hall-b-ushers",
      "name": "集會所招待組",
      "leaderId": "zhu-yu-lin",
      "memberIds": [
        "zhu-yu-lin",
        "a-jie"
      ],
      "status": "confirmed",
      "indexHidden": false,
      "periods": [
        {
          "label": "活動期間",
          "items": [
            "接待賓客、協助第二會場座位並維持秩序。"
          ]
        },
        {
          "label": "新娘進場時",
          "items": [
            {
              "id": "hall-b-usher-coverage",
              "text": "阿傑短暫支援直播機位 A 時，留守集會所招待崗位。",
              "leaderId": "zhu-yu-lin"
            }
          ]
        },
        {
          "label": "節目結束後",
          "scheduleId": "after-ceremony",
          "items": [
            "在演講結束，開始大合照時，開始移除背板附近椅子並集中堆疊。",
            "配合仕晏完成撤場。"
          ]
        }
      ]
    },
    {
      "id": "downstairs-ushers",
      "name": "樓下招待組",
      "memberIds": [
        "yuan-ting",
        "zeng-yi"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "主要工作",
          "items": [
            "協助抵達賓客並引導至二樓。",
            "提供方向及必要協助，配合育麟調度。"
          ]
        }
      ]
    },
    {
      "id": "chairs-stage",
      "name": "聚會所椅子及講台組",
      "leaderId": "chen-zhen",
      "memberIds": [
        "zhi-peng",
        "zhe-yuan",
        "yuan-ting",
        "zeng-yi",
        "chen-zhen"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午準備",
          "items": [
            "協助椅子排列，設置講桌、新人座椅及手語區。",
            "確認講台配置符合指定位置。"
          ]
        },
        {
          "label": "撤場",
          "items": [
            "正式大合照完成後，協助復原講台及座位配置。已安排婚宴先遣的人員協助至先遣離場時間。"
          ]
        }
      ],
      "notes": [
        "招待員及其他機動人員協助搬運。"
      ]
    },
    {
      "id": "floral",
      "name": "花藝及裝飾組",
      "memberIds": [
        "yu-tong",
        "ha-na",
        "ya-lin",
        "xiao-xuan"
      ],
      "supportIds": [
        "bi-fang",
        "yu-chen"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午準備",
          "items": [
            "講桌、會場及部分椅背花藝。",
            "裝飾聚會所及集會所之間的走廊",
            "完成後互相支援"
          ]
        },
        {
          "label": "撤場",
          "items": [
            "婚禮後撤收裝飾。"
          ]
        }
      ],
      "notes": [
        "碧芳、妤晨完成相片桌後加入；其他有空人員可協助。"
      ]
    },
    {
      "id": "photo-table",
      "name": "相片桌組",
      "memberIds": [
        "bi-fang",
        "yu-chen"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午準備",
          "items": [
            "在走廊靠近聚會所側設置相片桌。",
            "搬運、排列相片並完成桌面布置。",
            "完成後支援花藝組。",
            "相片桌及花藝準備在婚禮演講手語傳譯前完成。"
          ]
        },
        {
          "label": "打包婚宴物品",
          "items": [
            {
              "id": "photo-table-pack",
              "text": "打包需要帶往婚宴的指定照片及小物，交由婚宴先遣人員攜帶。",
              "memberIds": [
                "bi-fang",
                "yu-chen"
              ],
              "detailManaged": true
            }
          ]
        },
        {
          "label": "相片桌撤場",
          "items": [
            {
              "id": "photo-table-clear",
              "text": "整理相片桌的剩餘物資。桌布、花材及其他不需帶往婚宴的物品可集中暫放集會所，由新人隔天早上取回。",
              "leaderId": "bi-fang",
              "detailManaged": true
            }
          ]
        }
      ],
      "notes": [
        "碧芳正式婚禮期間負責手語傳譯，工作不可衝突。"
      ]
    },
    {
      "id": "dessert",
      "name": "甜點組",
      "memberIds": [
        "chen-xuan",
        "meng-xuan",
        "qiong-zhi"
      ],
      "supportIds": [
        "ya-lin"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午",
          "items": [
            "設置甜點桌、鋪設桌巾並完成裝飾。"
          ]
        },
        {
          "label": "接收甜點",
          "scheduleId": "guest-entry",
          "items": [
            "接收花果空間甜點，開放甜點及飲料。"
          ]
        },
        {
          "label": "活動期間",
          "items": [
            "補充甜點飲料、維持整潔，冷藏品使用保麗龍盒保存。",
            "照片列印開始後孟萱轉換崗位，陳萱留守甜點區。"
          ]
        },
        {
          "label": "甜點區撤場",
          "items": [
            {
              "id": "dessert-clear",
              "text": "整理剩餘甜點及用品、撤收甜點桌布並復原場地。",
              "memberIds": [
                "qiong-zhi",
                "ya-lin"
              ],
              "phase": "甜點區撤場完成前",
              "detailManaged": true
            }
          ]
        }
      ],
      "notes": [
        "機動支援人員如有需要再指定。"
      ]
    },
    {
      "id": "backdrop-setup",
      "name": "拍照背板設置組",
      "leaderId": "guang-zhong",
      "memberIds": [
        "en-sheng",
        "yun-xuan"
      ],
      "supportIds": [],
      "candidateIds": [],
      "status": "confirmed",
      "indexHidden": false,
      "periods": [
        {
          "label": "上午｜背板架設",
          "items": [
            {
              "id": "item-f968153c-292e-41d7-bd70-bfcd5f2192ab",
              "text": "搬運並架設拍照背板，確認位置及結構穩固。 "
            },
            {
              "id": "item-bbc7d26e-18d7-4970-9e8c-988517b07b6b",
              "text": "配合花藝組及攝影燈光組完成拍照區布置。"
            }
          ]
        },
        {
          "label": "停止拍照後｜背板撤收",
          "items": [
            {
              "id": "backdrop-clear",
              "text": "停止拍照後拆卸及收拾背板，於背板撤收期限前完成。",
              "leaderId": "guang-zhong",
              "memberIds": [
                "zhu-yu-lin",
                "a-jie"
              ],
              "detailManaged": true
            }
          ]
        },
        {
          "label": "背板撤收期限",
          "items": [
            {
              "id": "backdrop-clear-check",
              "text": "確認背板已拆卸並收拾完畢。",
              "leaderId": "guang-zhong",
              "memberIds": [
                "zhu-yu-lin",
                "a-jie"
              ],
              "detailManaged": true
            }
          ]
        }
      ],
      "notes": []
    },
    {
      "id": "photo-lighting",
      "name": "攝影燈光設置",
      "memberIds": [
        "groom",
        "meng-kai",
        "dexter"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午｜攝影燈光架設",
          "items": [
            {
              "id": "backdrop-light-handoff",
              "text": "架設背板攝影燈光、調整效果並試拍。",
              "memberIds": [
                "meng-kai",
                "dexter"
              ]
            },
            "確保燈架及線材安全。",
            {
              "id": "backdrop-light-setup",
              "text": "完成攝影燈光初步設定，交由孟楷與Dexter接手。",
              "leaderId": "groom"
            }
          ]
        },
        {
          "label": "停止拍照後｜攝影燈光撤收",
          "items": [
            {
              "id": "backdrop-light-clear",
              "text": "收拾攝影燈具及相關配件。",
              "leaderId": "dexter",
              "detailManaged": true
            }
          ]
        }
      ]
    },
    {
      "id": "information-desk",
      "name": "詢問處",
      "memberIds": [
        "wen-long",
        "meng-ting"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午",
          "items": [
            "在聚會所後方設桌並完成布置。"
          ]
        },
        {
          "label": "活動期間",
          "items": [
            "回答賓客問題並提供相關資訊。",
            "接收賓客送給新人的禮物，確保上面有送禮者的名字，妥善集中及保管。"
          ]
        },
        {
          "label": "婚禮後",
          "items": [
            "婚禮結束後，將詢問處收到的禮物送回新娘家。",
            "完成詢問處撤收及場地復原。"
          ]
        }
      ],
      "notes": [
        "送回新娘家的範圍僅限詢問處收到的禮物。",
        "桌布是否使用、禮物運送的確切時間待公布。"
      ]
    },
    {
      "id": "badges",
      "name": "胸花及胸章發放",
      "memberIds": [
        "groom"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "婚禮開始前",
          "items": [
            "於工作人員抵達及婚禮開始前完成。",
            {
              "id": "groom-corsage",
              "text": "負責發放胸花。",
              "leaderId": "groom",
              "role": "胸花發放"
            },
            {
              "id": "usher-staff-badges",
              "text": "負責發放工作人員胸章。",
              "leaderId": "groom",
              "role": "工作人員胸章發放"
            }
          ]
        }
      ]
    },
    {
      "id": "bridal-aid",
      "name": "婚紗及婚禮用品協助",
      "memberIds": [
        "hui-lin-bridal"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "婚禮期間",
          "items": [
            "保管結婚戒指與婚誓麥克風，坐前排待命。",
            "新人上台後視需要整理婚紗。",
            "婚誓提供麥克風，交換戒指時遞交戒指。"
          ]
        }
      ],
      "notes": [
        "新秘亦安排在前排。"
      ]
    },
    {
      "id": "av",
      "name": "影音組",
      "leaderId": "zi-yi",
      "memberIds": [
        "zi-yi"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午",
          "items": [
            "設置測試影音、麥克風、翻譯軟體、Zoom 與影片。",
            "確認機位編號並完成進場彩排。"
          ]
        },
        {
          "label": "Zoom 開放",
          "scheduleId": "zoom-open",
          "items": [
            "開放 Zoom，持續播放婚紗輪播。"
          ]
        },
        {
          "label": "婚禮開始",
          "scheduleId": "ceremony-start",
          "items": [
            "配合主席、播放進場音樂，依新娘位置切換焦點視訊。",
            "負責正式婚禮音控與影音。"
          ]
        },
        {
          "label": "婚禮後",
          "items": [
            "婚禮節目後負責主會場影音設備撤收。"
          ]
        },
        {
          "label": "婚禮節目結束後｜線上影片",
          "items": [
            {
              "id": "ceremony-online-films",
              "text": "使用自己的電腦，透過 Zoom 與線上參加者分享成長影片及婚紗輪播。",
              "leaderId": "lin-pei-xian",
              "detailManaged": true
            }
          ]
        }
      ]
    },
    {
      "id": "hall-b-av",
      "name": "第二會場投影設備",
      "leaderId": "item-603a3fee-efde-4ed2-a534-91b7a3cbaa4e",
      "memberIds": [
        "item-603a3fee-efde-4ed2-a534-91b7a3cbaa4e"
      ],
      "candidateIds": [],
      "status": "confirmed",
      "periods": [
        {
          "label": "上午｜架設及測試",
          "items": [
            {
              "id": "hall-b-projection-setup",
              "text": "架設集會所筆電、投影機、投影幕及音響，確認 Zoom 畫面及聲音正常。上午進場彩排及直播測試所需的投影條件須於彩排前準備好。",
              "leaderId": "item-603a3fee-efde-4ed2-a534-91b7a3cbaa4e"
            }
          ]
        },
        {
          "label": "架設完成期限",
          "items": [
            {
              "id": "hall-b-projection-confirmation",
              "text": "確認集會所投影設備已架設並測試完成。",
              "leaderId": "item-603a3fee-efde-4ed2-a534-91b7a3cbaa4e",
              "detailManaged": true
            }
          ]
        },
        {
          "label": "活動期間｜投影操作",
          "items": [
            {
              "id": "hall-b-projection-operation",
              "text": "負責第二會場投影，確認畫面與聲音正常，必要時協助調整。",
              "leaderId": "item-603a3fee-efde-4ed2-a534-91b7a3cbaa4e"
            }
          ]
        },
        {
          "label": "撤場｜投影設備",
          "items": [
            {
              "id": "hall-b-projection-clear",
              "text": "撤收第二會場筆電及投影相關設備。投影機及布幕置放於集會所，電腦歸還。",
              "leaderId": "item-603a3fee-efde-4ed2-a534-91b7a3cbaa4e"
            }
          ]
        }
      ],
      "notes": []
    },
    {
      "id": "livestream",
      "name": "直播攝影組",
      "memberIds": [
        "a-jie",
        "zhen-hong",
        "lin-pei-xian"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "機位",
          "items": [
            "A：阿傑，集會所門口手機固定拍攝。",
            "B：振宏，聚會所門口手機拍攝走廊。",
            "C：沛賢，拍攝聚會所進場、婚誓與交換戒指。",
            "D：聚會所固定攝影機，負責主要講台畫面。"
          ]
        }
      ],
      "notes": [
        "本組為 Zoom 畫面，與紀錄攝影組不同。"
      ]
    },
    {
      "id": "documentary-photo",
      "name": "紀錄攝影組",
      "memberIds": [
        "you-lei",
        "xin-en",
        "yu-chen"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "友蕾",
          "items": [
            "聚會所婚禮紀錄、進場、婚誓、戒指及正式大合照。"
          ]
        },
        {
          "label": "信恩",
          "items": [
            "集會所跟拍、自然抓拍及賓客活動紀錄。"
          ]
        },
        {
          "label": "妤晨",
          "items": [
            "用手機記錄婚禮演講"
          ]
        }
      ],
      "notes": []
    },
    {
      "id": "backdrop-photo-print",
      "name": "背板拍照及照片列印",
      "memberIds": [
        "meng-kai",
        "meng-xuan",
        "yu-chen"
      ],
      "status": "confirmed",
      "periods": [
        {
          "label": "孟楷｜背板攝影",
          "scheduleId": "backdrop-start",
          "items": [
            "引導賓客、確認構圖光線、拍照並交付列印。"
          ]
        },
        {
          "label": "孟萱｜照片列印",
          "scheduleId": "backdrop-start",
          "items": [
            "接收照片、操作印表機、發放照片並補充耗材。"
          ]
        },
        {
          "label": "服務原則",
          "scheduleId": "backdrop-start",
          "items": [
            "每組一張；賓客不必等待新人即可先拍照。"
          ]
        },
        {
          "label": "妤晨｜送照片",
          "scheduleId": "backdrop-start",
          "items": [
            "在賓客的照片列印完畢後交付照片"
          ]
        },
        {
          "label": "停止拍照後｜印表機收拾",
          "items": [
            {
              "id": "backdrop-printer-clear",
              "text": "拍照服務停止後，直接收拾印表機及相關配件。",
              "memberIds": [
                "meng-kai",
                "meng-xuan"
              ],
              "detailManaged": true
            }
          ]
        }
      ],
      "notes": []
    },
    {
      "id": "group-photo-host",
      "name": "大合照主持",
      "leaderId": "jing-wei",
      "memberIds": [],
      "status": "confirmed",
      "periods": [
        {
          "label": "正式大合照主持",
          "items": [
            {
              "id": "group-photo-host-work",
              "text": "婚禮節目結束後接過新人麥克風主持大合照，依新人提供的 PPT 安排分組及拍照順序，提醒下一組提前準備。配合攝影師及聚會所招待員掌握進度，建議以 16:10 前完成需要新人參與的合照為目標。",
              "leaderId": "jing-wei",
              "detailManaged": true
            }
          ]
        }
      ],
      "notes": []
    },
    {
      "id": "sign-language",
      "name": "手語傳譯",
      "memberIds": [
        "bi-fang",
        "hui-lin-bridal"
      ],
      "candidateIds": [],
      "status": "confirmed",
      "periods": [
        {
          "label": "婚禮演講",
          "items": [
            {
              "id": "sign-speech",
              "text": "在前排就座，於婚禮演講時進行手語傳譯。",
              "leaderId": "bi-fang",
              "phase": "婚禮演講"
            }
          ]
        },
        {
          "label": "唱詩歌132首",
          "items": [
            "慧霖於禱告開始前請至前排稍候。",
            {
              "id": "sign-song-132",
              "text": "在前排就座，於全體唱詩歌第 132 首時進行詩歌手語傳譯。",
              "leaderId": "hui-lin-bridal",
              "phase": "全體唱詩"
            }
          ]
        }
      ],
      "notes": [
        "固定攝影機不需為傳譯改變構圖。",
        "傳譯人員於前排就座，依節目安排進行傳譯。"
      ]
    }
  ],
  "venues": [
    {
      "id": "hall-a",
      "name": "A 場地｜聚會所",
      "capacity": "預計容納 120 人",
      "purpose": "主要婚禮會場",
      "items": [
        "手語區位於講台最左側。",
        "講桌位於中央偏左。",
        "新人兩張座椅位於講台右側。",
        "聚會所後方的詢問處由文龍、孟婷提供資訊、回答問題，並統一接收與保管送給新人的禮物。",
        "賓客座位保留中央走道。"
      ],
      "note": "椅子排列後再設置講台及花藝。"
    },
    {
      "id": "corridor",
      "name": "走廊",
      "purpose": "連接聚會所與集會所",
      "items": [
        "相片桌位於靠近聚會所的一側。",
        "中段牆壁設置簡單裝飾。",
        "保持動線暢通。"
      ]
    },
    {
      "id": "hall-b",
      "name": "B 場地｜集會所",
      "capacity": "預計容納 100–110 人",
      "purpose": "第二會場、甜點及背板拍照區",
      "items": [
        "第二會場投影區。",
        "甜點桌。",
        "拍照背板及攝影燈光區。",
        "照片列印區。",
        "新娘化妝小房間。"
      ],
      "note": "節目後由招待員移除背板附近椅子。撤場時可集中暫放指定物品，請保持走道及出入口暢通。"
    },
    {
      "id": "entrance",
      "name": "樓下入口及招待區",
      "purpose": "賓客抵達引導",
      "items": [
        "協助賓客確認方向。",
        "引導前往二樓會場。"
      ]
    }
  ],
  "seating": {
    "orientation": "以賓客面向講台的方向為準",
    "reserved": "座位區最左側、最靠左牆的四張椅子，連續前三排，共 12 席，保留給聾人賓客。",
    "family": "前四排其餘座位優先安排親屬；不包含 12 席聾人保留座位。",
    "general": "其餘座位供一般賓客使用。",
    "removal": "正式婚禮節目後，先引導前三排賓客移動並安排等待座位，再撤除前三排椅子及完全清空講台。講台及前方空間合併供大合照使用。",
    "disclaimer": "配置示意，非實際比例；椅子數量僅表達位置關係，不代表實際總數。"
  },
  "ceremony": {
    "start": "14:30",
    "targetEnd": "15:15–15:20（目標時間）",
    "startEventId": "ceremony-start",
    "endEventId": "ceremony-target",
    "items": [
      {
        "title": "主席開場",
        "detail": "由子靖父親主持。",
        "status": "confirmed"
      },
      {
        "title": "主席宣布新娘進場",
        "detail": "",
        "status": "confirmed"
      },
      {
        "title": "新娘與父親走出小房間",
        "detail": "循環播放詩歌第 132 首。",
        "status": "confirmed"
      },
      {
        "title": "新娘與父親經走廊前往聚會所",
        "detail": "",
        "status": "confirmed"
      },
      {
        "title": "子靖迎接新娘",
        "detail": "",
        "status": "confirmed"
      },
      {
        "title": "新人一起走上講台",
        "detail": "",
        "status": "confirmed"
      },
      {
        "title": "整理婚紗",
        "detail": "慧霖及新秘視需要協助。",
        "status": "confirmed"
      },
      {
        "title": "新人就座",
        "detail": "",
        "status": "confirmed"
      },
      {
        "title": "婚禮演講",
        "detail": "新娘父親演講，碧芳手語傳譯。",
        "status": "confirmed"
      },
      {
        "title": "移除新人座椅",
        "detail": "由聚會所招待員協助移除新人座椅，讓新人於原地站立進行婚誓。",
        "status": "confirmed"
      },
      {
        "title": "婚誓",
        "detail": "口語及手語進行；慧霖提供麥克風，沛賢拍近景。",
        "status": "confirmed"
      },
      {
        "title": "交換戒指",
        "detail": "慧霖遞交戒指，攝影人員捕捉畫面。",
        "status": "confirmed"
      },
      {
        "title": "禱告",
        "detail": "由新娘爸爸禱告，新人站立。",
        "status": "confirmed"
      },
      {
        "title": "介紹新人",
        "detail": "由婚禮主席，也就是新郎爸爸，介紹新人。",
        "status": "confirmed"
      },
      {
        "title": "全體唱詩第 132 首",
        "detail": "全體唱詩歌第 132 首，由慧霖負責詩歌手語傳譯。",
        "status": "confirmed"
      },
      {
        "title": "子靖致謝",
        "detail": "並宣布甜點、背板拍照及大合照安排。",
        "status": "confirmed"
      },
      {
        "title": "交接大合照主持人",
        "detail": "將麥克風交給敬偉。",
        "status": "confirmed"
      },
      {
        "title": "正式大合照及後續活動開始",
        "detail": "確認聚會所講台及前方拍照空間完全清空後開始拍攝。",
        "status": "confirmed"
      }
    ]
  },
  "cameraPositions": [
    {
      "id": "A",
      "operatorId": "a-jie",
      "device": "手機",
      "place": "集會所門口",
      "work": "固定拍攝新娘與父親走出小房間，不跟隨移動。"
    },
    {
      "id": "B",
      "operatorId": "zhen-hong",
      "device": "手機",
      "place": "聚會所門口",
      "work": "拍攝新娘與父親沿走廊前進。"
    },
    {
      "id": "C",
      "operatorId": "lin-pei-xian",
      "device": "相機及電腦",
      "place": "固定位置-聚會所左前方柱子旁",
      "work": "拍攝進場並跟拍至講台；婚誓及交換戒指時確保臉部與雙手完整入鏡。"
    },
    {
      "id": "D",
      "operator": "聚會所固定攝影機",
      "device": "固定攝影機",
      "place": "聚會所",
      "work": "主要畫面、主席、婚禮演講及其他固定畫面。"
    }
  ],
  "avCues": [
    {
      "moment": "14:00 Zoom 開放",
      "video": "婚紗輪播",
      "audio": "播放影片及音訊"
    },
    {
      "moment": "主席開場",
      "video": "聚會所鏡頭",
      "audio": "主席麥克風"
    },
    {
      "moment": "新娘走出化妝室",
      "video": "機位 A - 阿傑",
      "audio": "詩歌 132 循環播放"
    },
    {
      "moment": "新娘沿走廊前進",
      "video": "機位 B - 振宏",
      "audio": "持續播放詩歌"
    },
    {
      "moment": "新娘及爸爸進入聚會所後",
      "video": "機位 C - 沛賢",
      "audio": "持續播放詩歌"
    },
    {
      "moment": "新人就座",
      "video": "聚會所鏡頭",
      "audio": "適時停止背景音樂"
    },
    {
      "moment": "婚禮演講",
      "video": "聚會所鏡頭",
      "audio": "講者麥克風"
    },
    {
      "moment": "婚誓",
      "video": "機位 C - 沛賢",
      "audio": "無線麥克風"
    },
    {
      "moment": "交換戒指",
      "video": "機位 C - 沛賢",
      "audio": "確保新人及戒指畫面"
    },
    {
      "moment": "禱告及介紹新人",
      "video": "聚會所鏡頭",
      "audio": "配合現場麥克風"
    },
    {
      "moment": "全體唱詩",
      "video": "播放詩歌",
      "audio": "詩歌 132"
    },
    {
      "moment": "子靖致謝",
      "video": "機位 C - 沛賢",
      "audio": "無線麥克風"
    },
    {
      "moment": "大合照開始後",
      "video": "由沛賢使用自己的電腦透過 Zoom 分享影片。",
      "audio": "成長影片及婚紗輪播"
    }
  ],
  "avChecklist": [
    "所有直播機位事前加入 Zoom，使用 A、B、C、D 易辨識名稱。",
    "確認焦點視訊切換正常，供線上觀眾與集會所共同觀看。",
    "確認集會所接收畫面與主要會場音訊正常。",
    "避免移動機位麥克風與喇叭回授；集會所接收電腦關閉麥克風。",
    "確認影片分享包含聲音，Sony A7 III 與電腦連接正常。",
    "確認 Wi-Fi、電源穩定，線材不妨礙動線。"
  ],
  "equipment": [
    "聚會所現有電腦：Zoom 主控及音控。",
    "沛賢使用自己的電腦：相機直播及節目結束後透過 Zoom 分享成長影片及婚紗輪播。",
    "集會所電腦：Zoom 接收及投影。",
    "手機直播設備：機位 A、B。",
    "相片印表機及相紙、背板攝影燈光。",
    "婚誓用無線麥克風；譜架由勤萱攜帶。"
  ],
  "avInfo": {
    "note": "婚禮節目結束後，由沛賢使用自己的電腦，透過 Zoom 分享成長影片及婚紗輪播。"
  },
  "photoGroups": {
    "status": "confirmed",
    "message": "大合照分組及拍照順序依照新人提供的 PPT 進行。",
    "location": "聚會所",
    "photographerId": "you-lei",
    "hostId": "jing-wei",
    "assistantTeamId": "hall-a-ushers",
    "coordination": "場地轉換請見聚會所招待組。",
    "steps": [],
    "groups": []
  },
  "photoServices": [
    {
      "label": "活動紀錄",
      "title": "兩區機動攝影",
      "duties": [
        {
          "personId": "you-lei",
          "work": "聚會所婚禮紀錄、自然跟拍與正式大合照。"
        },
        {
          "personId": "xin-en",
          "work": "聚會所婚禮紀錄、集會所自然跟拍、互動抓拍與現場紀錄。"
        }
      ],
      "notes": []
    },
    {
      "label": "背板服務",
      "title": "拍照及照片列印",
      "duties": [
        {
          "personId": "meng-kai",
          "work": "引導、構圖、拍攝"
        },
        {
          "personId": "meng-xuan",
          "work": "列印、發放照片及補充耗材。"
        },
        {
          "personId": "yu-chen",
          "work": "交付照片。"
        }
      ],
      "notes": [
        "每組一張照片。",
        "賓客不必等待新人即可先拍照。"
      ]
    }
  ],
  "cleanup": {
    "summary": "新人 16:20 離場；各組收拾自己布置的物品，由場地負責人統一確認。",
    "keyTimes": [
      {
        "time": "16:00",
        "label": "停止背板拍照",
        "scheduleId": "backdrop-stop"
      },
      {
        "time": "16:30 前",
        "label": "背板撤收完成",
        "scheduleId": "backdrop-deadline"
      },
      {
        "time": "16:30 前",
        "label": "婚宴照片及小物完成打包",
        "scheduleId": "banquet-pack-deadline"
      },
      {
        "time": "17:15",
        "label": "全部撤收、整理及復原完成",
        "scheduleId": "cleanup-complete"
      },
      {
        "time": "17:20",
        "label": "剩餘工作人員最晚離場",
        "scheduleId": "staff-leave"
      }
    ],
    "storageNote": "指定用品撤收後暫放集會所，保持動線暢通。新人於 2026 年 12 月 27 日（星期日）早上自行取回。",
    "areas": [
      {
        "name": "A 場地及走廊撤場",
        "leaderId": "guang-zhong",
        "items": [
          "大合照完成後，再恢復講桌、講台、新人座椅、手語區及椅子配置。",
          "撤除其餘場地及椅背花藝。",
          "文龍、孟婷撤收詢問處並復原場地。臨時影音及攝影設備由各組收拾。",
          "撤收相片桌、走廊裝飾並清潔。",
          "各組撤收自己設置的物品，將指定暫存品整理後集中至集會所。"
        ],
        "note": "由光中確認聚會所與走廊復原，並與仕晏協調指定物品暫存。"
      },
      {
        "name": "B 場地撤場",
        "leaderId": "shi-yan",
        "items": [
          "收拾椅子、桌子及相關物品。",
          "撤收筆電投影設備，整理化妝室。",
          "各組撤收自己設置的物品，清潔並復原場地。",
          "指定暫存物品拆卸、整理及收納後，集中放在集會所適當位置，保持走道及出入口暢通，維持場地正常使用。"
        ],
        "note": "背板、甜點及投影設備依各組撤場分工執行，其餘場地復原由仕晏確認。"
      }
    ],
    "logistics": [
      {
        "title": "詢問處收到的禮物",
        "text": "婚禮結束後，由文龍、孟婷將詢問處收到的禮物送回新娘家。送回新娘家的範圍僅限這些禮物。",
        "status": "confirmed"
      },
      {
        "title": "集會所暫存與隔天取回",
        "text": "指定暫存物品拆卸、整理及收納後，集中放在集會所適當位置，保持走道及出入口暢通，維持場地正常使用。2026 年 12 月 27 日（星期日）早上，由子靖、新娘自行前往集會所取回指定暫存物品。",
        "status": "confirmed"
      },
      {
        "title": "婚宴照片及小物",
        "text": "由婚宴先遣人員攜帶已打包的指定照片及小物。其他暫存物品留在集會所。",
        "status": "confirmed"
      },
      {
        "title": "借用設備歸還",
        "text": "借用設備依原有安排歸還，有特殊歸還需求時依原指定方式處理。",
        "status": "confirmed"
      },
      {
        "title": "最後確認",
        "text": "光中、仕晏分別確認 A、B 場地；育麟協調招待員支援。",
        "status": "confirmed"
      }
    ]
  },
  "reception": {
    "venue": "晶宴會館－御豐館",
    "hall": "星辰劇場",
    "times": [],
    "advanceTeam": "",
    "advanceTasks": [],
    "groups": [
      {
        "id": "banquet-lead-team",
        "name": "婚宴總負責人",
        "leaderId": "en-sheng",
        "memberIds": [],
        "status": "confirmed",
        "periods": [
          {
            "label": "現場統籌",
            "items": [
              {
                "id": "banquet-lead-prep-1",
                "text": "確認布置進度，協調招待、詢問處、主持人及會館人員；掌握入席與節目進度，協助處理現場問題。"
              }
            ]
          }
        ]
      },
      {
        "id": "banquet-advance-team",
        "name": "婚宴工作人員",
        "memberIds": [
          "yun-xuan",
          "zhe-yuan",
          "yu-chen",
          "chen-xuan",
          "meng-xuan",
          "meng-kai",
          "zeng-yi",
          "en-sheng"
        ],
        "deadline": "婚宴賓客入場前完成準備",
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-ushers-team",
        "name": "婚宴招待組",
        "memberIds": [
          "yun-xuan",
          "zhe-yuan",
          "yu-chen",
          "meng-kai",
          "zeng-yi"
        ],
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-gifts-team",
        "name": "詢問及禮物接收",
        "memberIds": [
          "chen-xuan",
          "meng-xuan"
        ],
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-host-team",
        "name": "婚宴主持",
        "leaderId": "pin-yuan",
        "memberIds": [],
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-photo-team",
        "name": "婚宴攝影",
        "leaderId": "xin-en",
        "memberIds": [],
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-transport-team",
        "name": "新人交通",
        "leaderId": "bride-father",
        "memberIds": [],
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-prayer-team",
        "name": "用餐禱告",
        "leaderId": "sun-yu-long",
        "memberIds": [],
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-games-team",
        "name": "婚宴遊戲",
        "memberIds": [
          "hui-lin-bridal",
          "jing-ping"
        ],
        "status": "confirmed",
        "periods": [
          {
            "label": "遊戲準備",
            "items": [
              {
                "id": "banquet-games-prep-1",
                "text": "準備遊戲內容、PPT、道具及獎品。"
              }
            ]
          }
        ]
      },
      {
        "id": "banquet-dance-team",
        "name": "舞蹈表演",
        "memberIds": [],
        "external": "2266 舞團",
        "status": "confirmed",
        "periods": []
      },
      {
        "id": "banquet-couple-team",
        "name": "新人及送客安排",
        "memberIds": [
          "groom",
          "qin-xuan"
        ],
        "status": "confirmed",
        "periods": [
          {
            "label": "影音檔案交接",
            "items": [
              {
                "id": "banquet-couple-prep-1",
                "text": "準備婚宴所需的音樂及影片，交接給晶宴會館。"
              }
            ]
          }
        ]
      },
      {
        "id": "banquet-av-team",
        "name": "影音及音控",
        "memberIds": [],
        "external": "晶宴會館",
        "status": "confirmed",
        "periods": [
          {
            "label": "婚宴影音交接",
            "items": [
              "接收新人提供的音樂及影片檔案。"
            ]
          },
          {
            "label": "節目影音",
            "items": [
              "配合遊戲及舞蹈表演，依節目進度切換影音。"
            ]
          }
        ]
      }
    ]
  },
  "people": [
    {
      "id": "guang-zhong",
      "name": "光中"
    },
    {
      "id": "zhu-yu-lin",
      "name": "育麟"
    },
    {
      "id": "shi-yan",
      "name": "仕晏"
    },
    {
      "id": "chen-zhen",
      "name": "陳真"
    },
    {
      "id": "zhen-hong",
      "name": "振宏"
    },
    {
      "id": "yuan-ting",
      "name": "遠庭"
    },
    {
      "id": "zeng-yi",
      "name": "曾奕"
    },
    {
      "id": "a-jie",
      "name": "阿傑"
    },
    {
      "id": "zhi-peng",
      "name": "志鵬"
    },
    {
      "id": "zhe-yuan",
      "name": "哲元"
    },
    {
      "id": "xiao-xuan",
      "name": "小瑄"
    },
    {
      "id": "qiong-zhi",
      "name": "瓊之"
    },
    {
      "id": "yu-tong",
      "name": "雨彤"
    },
    {
      "id": "ha-na",
      "name": "哈娜"
    },
    {
      "id": "ya-lin",
      "name": "雅琳"
    },
    {
      "id": "bi-fang",
      "name": "碧芳"
    },
    {
      "id": "yu-chen",
      "name": "妤晨"
    },
    {
      "id": "chen-xuan",
      "name": "陳萱"
    },
    {
      "id": "meng-xuan",
      "name": "孟萱"
    },
    {
      "id": "en-sheng",
      "name": "恩生"
    },
    {
      "id": "yun-xuan",
      "name": "芸瑄"
    },
    {
      "id": "groom",
      "name": "子靖"
    },
    {
      "id": "meng-kai",
      "name": "孟楷"
    },
    {
      "id": "dexter",
      "name": "Dexter"
    },
    {
      "id": "wen-long",
      "name": "文龍"
    },
    {
      "id": "meng-ting",
      "name": "孟婷"
    },
    {
      "id": "hui-lin-bridal",
      "name": "慧霖"
    },
    {
      "id": "zi-yi",
      "name": "子奕"
    },
    {
      "id": "lin-pei-xian",
      "name": "沛賢"
    },
    {
      "id": "you-lei",
      "name": "友蕾"
    },
    {
      "id": "xin-en",
      "name": "信恩"
    },
    {
      "id": "item-603a3fee-efde-4ed2-a534-91b7a3cbaa4e",
      "name": "文梵"
    },
    {
      "id": "qin-xuan",
      "name": "勤萱"
    },
    {
      "id": "bride-father",
      "name": "新娘爸爸"
    },
    {
      "id": "pin-yuan",
      "name": "品元"
    },
    {
      "id": "sun-yu-long",
      "name": "孫玉龍"
    },
    {
      "id": "jing-ping",
      "name": "瀞評"
    },
    {
      "id": "jing-wei",
      "name": "敬偉"
    }
  ]
};

const staffFallbackUpdatedOn = "2026 年 12 月 4 日";
const staffOverview = {
  "staff-arrival": {
    "overviewTitle": "工作人員抵達"
  },
  "setup-start": {
    "overviewTitle": "場地布置及設備設置"
  },
  "rehearsal": {
    "overviewTitle": "進場彩排及影音測試",
    "guideTeamIds": [
      "av"
    ]
  },
  "makeup": {
    "overviewHidden": false,
    "guideTeamIds": [
      "bridal-aid"
    ]
  },
  "lunch-pickup": {
    "overviewHidden": true
  },
  "lunch": {
    "overviewTitle": "工作人員午餐"
  },
  "final-check": {
    "overviewHidden": true,
    "guideTeamIds": [
      "hall-a-ushers",
      "av"
    ]
  },
  "guest-entry": {
    "overviewTitle": "賓客入場、甜點開放"
  },
  "usher-gift-referral": {
    "overviewHidden": true,
    "guideTeamIds": [
      "hall-a-ushers",
      "hall-b-ushers",
      "downstairs-ushers"
    ]
  },
  "backdrop-start": {
    "overviewHidden": false
  },
  "ceremony-wedding-prayer": {
    "overviewHidden": true
  },
  "ceremony-target": {
    "overviewTitle": "預計開始大合照"
  },
  "after-ceremony": {
    "overviewHidden": true
  },
  "couple-leave": {
    "overviewTitle": "新人離開聚會所",
    "overviewHidden": false
  },
  "ceremony-photo-departure": {
    "overviewHidden": false
  },
  "banquet-advance-departure": {
    "overviewTitle": "婚宴工作人員離場",
    "overviewHidden": false
  },
  "banquet-rehearsal": {
    "overviewHidden": true
  },
  "reception-arrival": {
    "overviewTitle": "婚宴工作人員抵達",
    "overviewHidden": false
  },
  "cleanup-complete": {
    "overviewTitle": "全部撤場完成"
  },
  "staff-leave": {
    "overviewTitle": "工作人員最晚離場"
  },
  "banquet-guest-entry": {
    "overviewHidden": false
  },
  "reception-start": {
    "overviewTitle": "婚宴開始",
    "overviewHidden": false
  },
  "banquet-prayer": {
    "overviewHidden": true
  },
  "banquet-dinner-loop": {
    "overviewHidden": true
  },
  "banquet-growth-film": {
    "overviewHidden": true
  },
  "banquet-couple-speech": {
    "overviewHidden": true
  },
  "banquet-games": {
    "overviewHidden": true
  },
  "banquet-table-photos": {
    "overviewHidden": true
  },
  "banquet-dance": {
    "overviewHidden": true
  },
  "banquet-flex": {
    "overviewHidden": true
  },
  "send-off": {
    "overviewHidden": true
  },
  "banquet-pack-up": {
    "overviewHidden": true
  },
  "banquet-hall-close": {
    "overviewHidden": true
  },
  "banquet-room-close": {
    "overviewHidden": true
  },
  "stored-items-pickup": {
    "overviewHidden": true
  }
};

if (typeof module !== "undefined" && module.exports) module.exports = weddingData;
