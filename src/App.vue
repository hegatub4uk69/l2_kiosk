<template>
  <v-app>
    <nav class="navbar navbar-inverse">
      <div class="nav-container">
        <div class="nav-left">
          <router-link to="/" class="logo">
            <span class="logo-content">
              <span class="letter">L</span>
              <span class="exponent">2</span>
            </span>
          </router-link>
        </div>

        <div class="nav-right">
          <span class="org-title">Организация: ОГАУЗ "ГИМДКБ" г.ИРКУТСКА</span>
        </div>
      </div>
    </nav>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<style scoped>
.navbar-inverse {
  border-radius: 0;
  background-color: #656d78;
  border: 0;
  padding: 0;
  margin: 0;
}

.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 36px; /* Фиксированная высота */
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  height: 100%;
}

.logo {
  display: block;
  width: 36px;
  height: 36px;
  background: #049372;
  color: #fff !important;
  text-decoration: none !important;
  margin: 0;
  padding: 0;
}

.logo-content {
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-weight: 400;
  font-style: italic;
}

.letter {
  font-size: 26px;
  line-height: 1;
  transform: translateY(-1px); /* Тонкая настройка */
}

.exponent {
  font-size: 16px;
  font-style: italic;
  line-height: 1;
  transform: translateY(-6px) translateX(-1px); /* Точное позиционирование верхнего индекса */
}

/* Firefox-specific фикс */
@-moz-document url-prefix() {
  .letter {
    transform: translateY(0);
  }

  .exponent {
    transform: translateY(-7px) translateX(-1px);
  }
}

.logo:hover {
  box-shadow: 0 0 5px #0c8b6e;
  background-color: #0c8b6e !important;
}

.org-title {
  font-size: 16px;
  color: white;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 36px;
  margin-right: 15px;
}
</style>
