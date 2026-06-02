# Moodio Project Brief

## User Direction

- Build the site using the approaches from the React course PDFs for weeks 03 through 13 as much as possible.
- Main stack: React, TypeScript, Vite, and HTML.
- Keep CSS collected in a separate `style.css` file.
- Even though week 13 covers Styled-Components, prefer centralized CSS in `style.css`; use week 13 mainly for deployment-related guidance unless the user changes this direction.
- Site name: Moodio.
- Project topic: AI-based playlist recommendation web app.
- Main users: music listeners in their 20s and 30s.
- Core flow: user enters situation/mood, AI analyzes it, then Spotify-style music recommendations are shown.
- Main APIs: Spotify Web API and Gemini API. The current implementation shows explicit errors instead of fake fallback recommendations when API calls fail.
- Deployment target: Railway.

## Reference PDFs

- `03.리액트 JSX 문법과 컴포넌트 설계.pdf`
- `04.컴포넌트 작성 및 State 관리.pdf`
- `05.컴포넌트 생명주기와 훅(Hook).pdf`
- `06.이벤트 처리 및 조건부 렌더링.pdf`
- `07.리스트(List)와 키(Key) 및 입력 폼(Forms).pdf`
- `09.리액트라우터.pdf`
- `10.Restful API 연동.pdf`
- `11.상태(State) 관리.pdf`
- `12.타입스크립트 맛보기 및 적용.pdf`
- `13. Styled-Component 및 배포.pdf`
- `REPORT1(B반)_프로젝트.pdf`

## Course Material To Emphasize During Implementation

- JSX and component design.
- Component state management.
- Hooks and component lifecycle behavior.
- Event handling and conditional rendering.
- Lists, keys, and forms.
- React Router routes and pages.
- RESTful API integration where useful.
- Global state management where useful.
- TypeScript component typing.
- Deployment workflow.

## Implemented Site Structure

- `/`: Home page with Moodio intro, start button, 3-step flow, and example prompts.
- `/maker`: Playlist Maker page with prompt textarea, example prompt buttons, and AI analysis request.
- `/result`: Result page with AI playlist concept, mood tags, Spotify search keywords, recommended tracks, and playlist cards.
- `/saved`: Saved page showing tracks stored through global state and `localStorage`.
- `/track/:id`: Track Detail page with album cover, track metadata, Spotify link, and save button.

## Implemented Component Structure

- `Header`
- `HeroSection`
- `PromptInput`
- `ExamplePromptButton`
- `AiPlaylistCard`
- `MoodTagList`
- `TrackCard`
- `PlaylistCard`
- `SaveButton`
- `LoadingSpinner`
- `ErrorMessage`

## Project Requirements From `REPORT1(B반)_프로젝트.pdf`

Note: the PDF body title says `REPORT2(B반) - 종합 프로젝트`, although the file name is `REPORT1(B반)_프로젝트.pdf`.

- Choose one of the suggested topics or a free topic.
  - Suggested topics: personal schedule management app / Todo List, online shopping mall website, library seat reservation system.
  - Free topic is allowed.
- Implement at least 5 components.
- Use React Router and provide at least 3 URL screens.
- Apply at least 3 Hook functions and state why they are needed.
- Apply global state and state why it is needed.
- Apply TypeScript to at least 1 component.
- Deploy the completed website so it is externally accessible.

## Submission Requirements

- Submit a report PDF containing:
  - Cover page with student number, name, submission date, etc.
  - System architecture diagram and necessary design documents.
  - Major source code and technology stack explanation.
  - AI usage details.
  - Screenshots showing execution results.
  - Deployment URL.
- Submit source code as one compressed file, excluding `./node_modules`.
- Final submission: one report PDF and one source-code archive to the assignment board.
- Deadline: June 7, 2026 at 23:59.
