import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlbumService } from '../../../../core/services/album/album-service';
import { Imagenes } from '../../../../core/services/imagenes';
import { Auth } from '../../../../core/services/auth';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-referencias',
  imports: [CommonModule, FormsModule],
  templateUrl: './referencias.html',
  styleUrl: './referencias.scss',
})
export class Referencias implements OnInit, OnDestroy {
  imagenes: any[] = [];
  tiempoPorFoto: number = 10;
  indiceActual: number = 0;
  tiempoRestante: number = 0;
  pausado: boolean = false;
  resetting: boolean = false;
  bgUrl: string = '';
  transitioning: boolean = false;
  mostrarModalFin: boolean = false;
  extraFotos: number | null = null;
  cargandoExtra: boolean = false;

  private intervalo: any = null;
  private albumId: number = 0;
  private query: string | null = null;
  private soloNuevas: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private albumService: AlbumService,
    private cdr: ChangeDetectorRef,
    private imagenesService: Imagenes,
    private authService: Auth
  ) { }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  ngOnInit() {
    this.albumId = Number(this.route.snapshot.paramMap.get('id'));
    this.query = this.route.snapshot.paramMap.get('query');
    const count = Number(this.route.snapshot.queryParamMap.get('count')) || 10;
    this.soloNuevas = this.route.snapshot.queryParamMap.get('soloNuevas') === 'true';
    this.tiempoPorFoto = Number(this.route.snapshot.queryParamMap.get('tiempo')) || 10;

    if (!isNaN(this.albumId) && this.albumId > 0) {
      this.albumService.getImagenesAlbum(this.albumId, count, this.soloNuevas).subscribe({
        next: data => {
          this.imagenes = data;
          this.bgUrl = (data[0] as any)?.url ?? (data[0] as any)?.urlSmall ?? '';
          this.iniciarCronometro();
          this.cdr.detectChanges();
        },
        error: err => console.error(err)
      });
    } else if (this.query) {
      this.imagenesService.buscarImagenes(this.query, count).subscribe({
        next: data => {
          this.imagenes = data;
          this.bgUrl = (data[0] as any)?.url ?? (data[0] as any)?.urlSmall ?? '';
          this.iniciarCronometro();
          this.cdr.detectChanges();
        },
        error: err => console.error(err)
      });
    }
  }

  ngOnDestroy() {
    this.detenerCronometro();
  }

  get imagenActual(): any {
    return this.imagenes[this.indiceActual] ?? null;
  }

  get progreso(): number {
    return ((this.tiempoPorFoto - this.tiempoRestante) / this.tiempoPorFoto) * 100;
  }

  irA(indice: number) {
    if (indice < 0 || indice >= this.imagenes.length) return;
    this.transitioning = true;
    this.cdr.detectChanges();
    this.indiceActual = indice;
    this.iniciarCronometro();
    this.cdr.detectChanges();
  }

  anterior() { this.irA(this.indiceActual - 1); }
  siguiente() {
    if (this.indiceActual === this.imagenes.length - 1) {
      this.detenerCronometro();
      this.mostrarModalFin = true;
    } else {
      this.irA(this.indiceActual + 1);
    }
  }

  onImageLoaded() {
    this.bgUrl = this.imagenActual?.url ?? this.imagenActual?.urlSmall ?? '';
    this.transitioning = false;
    this.cdr.detectChanges();
  }

  togglePausa() {
    if (this.pausado) {
      this.pausado = false;
      this.iniciarCronometro();
    } else {
      this.pausado = true;
      this.detenerCronometro();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (!this.imagenActual) return;
    if (event.code === 'ArrowRight') { event.preventDefault(); this.siguiente(); }
    else if (event.code === 'ArrowLeft') { event.preventDefault(); this.anterior(); }
    else if (event.code === 'Space') { event.preventDefault(); this.togglePausa(); }
  }

  salir() {
    this.router.navigate(['/']);
  }

  seguirDibujando() {
    const count = this.extraFotos && this.extraFotos > 0 ? this.extraFotos : 10;
    this.cargandoExtra = true;
    this.cdr.detectChanges();

    const onSuccess = (data: any[]) => {
      this.imagenes = [...this.imagenes, ...data];
      this.mostrarModalFin = false;
      this.extraFotos = null;
      this.cargandoExtra = false;
      this.irA(this.indiceActual + 1);
      this.cdr.detectChanges();
    };
    const onError = (err: any) => {
      console.error(err);
      this.cargandoExtra = false;
      this.cdr.detectChanges();
    };

    if (!isNaN(this.albumId) && this.albumId > 0) {
      this.albumService.getImagenesAlbum(this.albumId, count, true).subscribe({ next: onSuccess, error: onError });
    } else if (this.query) {
      this.albumService.getMisAlbumes().subscribe({
        next: (albumes) => {
          const album = albumes.find((a: any) => a.titulo?.toLowerCase() === this.query!.toLowerCase());
          if (album) {
            this.albumService.getImagenesAlbum(album.id, count, true).subscribe({ next: onSuccess, error: onError });
          } else {
            this.imagenesService.buscarImagenes(this.query!, count).subscribe({ next: onSuccess, error: onError });
          }
        },
        error: () => {
          this.imagenesService.buscarImagenes(this.query!, count).subscribe({ next: onSuccess, error: onError });
        }
      });
    }
  }

  private iniciarCronometro() {
    this.detenerCronometro();
    this.resetting = true;
    this.tiempoRestante = this.tiempoPorFoto;
    this.cdr.detectChanges();
    setTimeout(() => { this.resetting = false; this.cdr.detectChanges(); }, 150);

    this.intervalo = setInterval(() => {
      this.tiempoRestante--;
      this.cdr.detectChanges();

      if (this.tiempoRestante <= 0) {
        const siguiente = this.indiceActual + 1;
        if (siguiente < this.imagenes.length) {
          this.irA(siguiente);
        } else {
          this.detenerCronometro();
          this.mostrarModalFin = true;
          this.cdr.detectChanges();
        }
      }
    }, 1000);
  }

  private detenerCronometro() {
    if (this.intervalo) {
      clearInterval(this.intervalo);
      this.intervalo = null;
    }
  }
}
